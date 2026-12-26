package handler

import (
	"crypto/pbkdf2"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"encoding/json"
	"errors"
	"mime"
	"net"
	"net/http"
	"net/url"
	"regexp"
	"strings"
	"time"

	"gewu/server/internal/store"
)

const sessionCookie = "gewu_session"
const sessionLifetime = 30 * 24 * time.Hour
const passwordIterations = 600_000

var usernamePattern = regexp.MustCompile(`^[a-z0-9_]{3,32}$`)
var submissionPattern = regexp.MustCompile(`^[a-f0-9]{32}$`)

type attemptWindow struct {
	count   int
	expires time.Time
}

func (h *Handler) accountRoutes(mux *http.ServeMux) {
	mux.HandleFunc("POST /api/v1/auth/register", h.jsonMutation(func(w http.ResponseWriter, r *http.Request) { h.signIn(w, r, true) }))
	mux.HandleFunc("POST /api/v1/auth/login", h.jsonMutation(func(w http.ResponseWriter, r *http.Request) { h.signIn(w, r, false) }))
	mux.HandleFunc("POST /api/v1/auth/logout", h.jsonMutation(h.logout))
	mux.HandleFunc("GET /api/v1/learning", h.withAccount(h.learning))
	mux.HandleFunc("PUT /api/v1/learning/lessons/{lessonId}", h.jsonMutation(h.withAccount(h.visitLesson)))
	mux.HandleFunc("POST /api/v1/learning/answers", h.jsonMutation(h.withAccount(h.answer)))
}

func (h *Handler) jsonMutation(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		mediaType, _, err := mime.ParseMediaType(r.Header.Get("Content-Type"))
		if err != nil || mediaType != "application/json" {
			writeErr(w, http.StatusUnsupportedMediaType, "请求须使用 JSON")
			return
		}
		if origin := r.Header.Get("Origin"); origin != "" {
			source, err := url.Parse(origin)
			if err != nil || source.Host != r.Host || (source.Scheme != "http" && source.Scheme != "https") {
				writeErr(w, http.StatusForbidden, "请求来源不匹配")
				return
			}
		}
		next(w, r)
	}
}

func (h *Handler) allowSignIn(r *http.Request) bool {
	ip, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		ip = r.RemoteAddr
	}
	if peer := net.ParseIP(ip); peer != nil && peer.IsLoopback() {
		if realIP := net.ParseIP(r.Header.Get("X-Real-IP")); realIP != nil {
			ip = realIP.String()
		}
	}
	h.authMu.Lock()
	defer h.authMu.Unlock()
	now := time.Now()
	for key, window := range h.authAttempts {
		if !window.expires.After(now) {
			delete(h.authAttempts, key)
		}
	}
	window, exists := h.authAttempts[ip]
	if !exists {
		if len(h.authAttempts) >= 4096 {
			return false
		}
		window.expires = now.Add(time.Minute)
	}
	if window.count >= 10 {
		return false
	}
	window.count++
	h.authAttempts[ip] = window
	return true
}

func (h *Handler) signIn(w http.ResponseWriter, r *http.Request, register bool) {
	if !h.allowSignIn(r) {
		w.Header().Set("Retry-After", "60")
		writeErr(w, http.StatusTooManyRequests, "操作过于频繁，请稍后重试")
		return
	}
	var body struct {
		Username string `json:"username"`
		Password string `json:"password"`
	}
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 4096)).Decode(&body); err != nil {
		writeErr(w, http.StatusBadRequest, "请求体格式错误")
		return
	}
	username := strings.ToLower(strings.TrimSpace(body.Username))
	if !usernamePattern.MatchString(username) || len(body.Password) < 12 || len(body.Password) > 256 {
		writeErr(w, http.StatusBadRequest, "用户名须为 3–32 位字母、数字或下划线，密码须为 12–256 字节")
		return
	}
	var userID string
	salt, hash := make([]byte, 16), make([]byte, 32)
	var err error
	if register {
		rand.Read(salt)
		userID = "account:" + hex.EncodeToString(randBytes(16))
	} else {
		var storedSalt, storedHash []byte
		userID, storedSalt, storedHash, err = h.store.AccountCredentials(username)
		if err == nil {
			salt, hash = storedSalt, storedHash
		} else if !store.IsMissingAccount(err) {
			writeErr(w, http.StatusInternalServerError, "账号服务暂不可用")
			return
		}
	}
	computed, err := pbkdf2.Key(sha256.New, body.Password, salt, passwordIterations, 32)
	if err != nil {
		writeErr(w, http.StatusInternalServerError, "账号服务暂不可用")
		return
	}
	if register {
		if err := h.store.CreateAccount(userID, username, salt, computed); err != nil {
			if errors.Is(err, store.ErrUsernameTaken) {
				writeErr(w, http.StatusConflict, "此用户名不可用")
			} else {
				writeErr(w, http.StatusInternalServerError, "注册失败")
			}
			return
		}
	} else if subtle.ConstantTimeCompare(hash, computed) != 1 || userID == "" {
		writeErr(w, http.StatusUnauthorized, "用户名或密码不正确")
		return
	}
	token := hex.EncodeToString(randBytes(32))
	digest := sha256.Sum256([]byte(token))
	if old, ok := sessionHash(r); ok {
		if err := h.store.DeleteSession(old[:]); err != nil {
			writeErr(w, http.StatusInternalServerError, "无法更新会话")
			return
		}
	}
	if err := h.store.CreateSession(userID, digest[:], time.Now().Add(sessionLifetime).Unix()); err != nil {
		writeErr(w, http.StatusInternalServerError, "无法建立登录会话")
		return
	}
	h.setSessionCookie(w, r, token, int(sessionLifetime.Seconds()))
	writeJSON(w, http.StatusOK, map[string]string{"username": username})
}

func randBytes(size int) []byte {
	value := make([]byte, size)
	rand.Read(value)
	return value
}

func sessionHash(r *http.Request) ([32]byte, bool) {
	cookie, err := r.Cookie(sessionCookie)
	if err != nil || len(cookie.Value) != 64 {
		return [32]byte{}, false
	}
	return sha256.Sum256([]byte(cookie.Value)), true
}

func (h *Handler) setSessionCookie(w http.ResponseWriter, r *http.Request, token string, maxAge int) {
	secure := true
	host, _, err := net.SplitHostPort(r.Host)
	if err != nil {
		host = r.Host
	}
	if r.TLS == nil && r.Header.Get("X-Forwarded-Proto") != "https" && (host == "localhost" || host == "127.0.0.1" || host == "::1") {
		secure = false
	}
	http.SetCookie(w, &http.Cookie{
		Name: sessionCookie, Value: token, Path: "/", MaxAge: maxAge,
		HttpOnly: true, Secure: secure, SameSite: http.SameSiteLaxMode,
	})
}

func (h *Handler) logout(w http.ResponseWriter, r *http.Request) {
	if digest, ok := sessionHash(r); ok {
		if err := h.store.DeleteSession(digest[:]); err != nil {
			writeErr(w, http.StatusInternalServerError, "退出失败")
			return
		}
	}
	h.setSessionCookie(w, r, "", -1)
	w.WriteHeader(http.StatusNoContent)
}

func (h *Handler) withAccount(next func(http.ResponseWriter, *http.Request, string, string)) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		if digest, ok := sessionHash(r); ok {
			uid, username, err := h.store.SessionAccount(digest[:])
			if err == nil {
				if r.Method != http.MethodGet && r.Header.Get("X-Learning-Account") != username {
					writeErr(w, http.StatusConflict, "登录账号已变化，请重新打开课程")
					return
				}
				next(w, r, uid, username)
				return
			}
			if !store.IsMissingAccount(err) {
				writeErr(w, http.StatusInternalServerError, "账号服务暂不可用")
				return
			}
		}
		writeErr(w, http.StatusUnauthorized, "请先登录")
	}
}

func (h *Handler) learning(w http.ResponseWriter, _ *http.Request, uid, username string) {
	records, err := h.store.LearningRecords(uid)
	if err != nil {
		writeErr(w, http.StatusInternalServerError, "读取学习记录失败")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"username": username, "records": records})
}

func (h *Handler) visitLesson(w http.ResponseWriter, r *http.Request, uid, username string) {
	lessonID := r.PathValue("lessonId")
	for _, lesson := range h.lessons {
		if lesson.ID != lessonID {
			continue
		}
		if _, err := h.store.PutProgress(uid, lessonID, "learning", 0); err != nil {
			writeErr(w, http.StatusInternalServerError, "保存学习进度失败")
			return
		}
		h.learning(w, r, uid, username)
		return
	}
	writeErr(w, http.StatusNotFound, "课程不存在")
}

func (h *Handler) answer(w http.ResponseWriter, r *http.Request, uid, username string) {
	var body struct {
		LessonID     string `json:"lessonId"`
		QuestionID   string `json:"questionId"`
		Chosen       *int   `json:"chosen"`
		SubmissionID string `json:"submissionId"`
	}
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 4096)).Decode(&body); err != nil || body.Chosen == nil || !submissionPattern.MatchString(body.SubmissionID) {
		writeErr(w, http.StatusBadRequest, "提交格式错误")
		return
	}
	for _, lesson := range h.lessons {
		if lesson.ID != body.LessonID {
			continue
		}
		for _, quiz := range lesson.Quizzes {
			if quiz.ID != body.QuestionID {
				continue
			}
			if *body.Chosen < 0 || *body.Chosen >= len(quiz.Options) {
				writeErr(w, http.StatusBadRequest, "选项不存在")
				return
			}
			correct := *body.Chosen == quiz.Answer
			if _, err := h.store.RecordLearningAttempt(uid, lesson.ID, quiz.ID, body.SubmissionID, *body.Chosen, correct, len(lesson.Quizzes)); err != nil {
				writeErr(w, http.StatusInternalServerError, "保存答题失败")
				return
			}
			h.learning(w, r, uid, username)
			return
		}
	}
	writeErr(w, http.StatusNotFound, "题目不存在")
}
