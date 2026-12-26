// Package handler：HTTP API（/api/v1），含知识点目录检索与学习数据读写。
package handler

import (
	"encoding/json"
	"errors"
	"net/http"
	"os"
	"regexp"
	"strings"
	"sync"

	"gewu/server/internal/store"
)

type Quiz struct {
	ID      string   `json:"id"`
	Prompt  string   `json:"prompt"`
	Options []string `json:"options"`
	Answer  int      `json:"answer"`
	Explain string   `json:"explain"`
}

type Lesson struct {
	ID         string `json:"id"`
	Grade      string `json:"grade"`
	Title      string `json:"title"`
	Tagline    string `json:"tagline"`
	Glyph      string `json:"glyph"`
	Difficulty int    `json:"difficulty"`
	Status     string `json:"status"`
	Quizzes    []Quiz `json:"quizzes,omitempty"`
}

var userIDRe = regexp.MustCompile(`^[A-Za-z0-9_-]{8,64}$`)

type Handler struct {
	store        *store.Store
	lessons      []Lesson
	authMu       sync.Mutex
	rateAttempts map[string]attemptWindow
}

func New(st *store.Store, lessons []Lesson) *Handler {
	return &Handler{store: st, lessons: lessons, rateAttempts: make(map[string]attemptWindow)}
}

// Routes 返回业务路由表；跨域中间件与附加路由由 main 统一装配。
func (h *Handler) Routes() *http.ServeMux {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /healthz", func(w http.ResponseWriter, r *http.Request) {
		writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
	})
	mux.HandleFunc("GET /api/v1/lessons", h.auth(h.listLessons))
	mux.HandleFunc("GET /api/v1/progress", h.auth(h.getProgress))
	mux.HandleFunc("PUT /api/v1/progress/{lessonId}", h.auth(h.putProgress))
	mux.HandleFunc("POST /api/v1/quiz-attempts", h.auth(h.postAttempt))
	mux.HandleFunc("GET /api/v1/wrong-questions", h.auth(h.listWrong))
	mux.HandleFunc("DELETE /api/v1/wrong-questions/{lessonId}/{questionId}", h.auth(h.dismissWrong))
	h.accountRoutes(mux)
	return mux
}

// auth 校验匿名设备 ID 并保证 users 表存在该记录。
func (h *Handler) auth(next func(http.ResponseWriter, *http.Request, string)) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		uid := r.Header.Get("X-User-Id")
		if !userIDRe.MatchString(uid) {
			writeErr(w, http.StatusBadRequest, "缺少或非法的 X-User-Id")
			return
		}
		if err := h.store.EnsureUser(uid); err != nil {
			writeErr(w, http.StatusInternalServerError, "存储异常")
			return
		}
		next(w, r, uid)
	}
}

func (h *Handler) listLessons(w http.ResponseWriter, r *http.Request, _ string) {
	q := strings.ToLower(strings.TrimSpace(r.URL.Query().Get("q")))
	out := make([]Lesson, 0, len(h.lessons))
	for _, l := range h.lessons {
		if q == "" || strings.Contains(strings.ToLower(l.Title+l.Tagline+l.ID), q) {
			out = append(out, l)
		}
	}
	writeJSON(w, http.StatusOK, out)
}

func (h *Handler) getProgress(w http.ResponseWriter, r *http.Request, uid string) {
	items, streak, err := h.store.GetProgress(uid)
	if err != nil {
		writeErr(w, http.StatusInternalServerError, "读取进度失败")
		return
	}
	if items == nil {
		items = []store.Progress{}
	}
	writeJSON(w, http.StatusOK, map[string]any{"items": items, "streak": streak})
}

func (h *Handler) putProgress(w http.ResponseWriter, r *http.Request, uid string) {
	var body struct {
		Status string `json:"status"`
		Score  int    `json:"score"`
	}
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 4096)).Decode(&body); err != nil {
		writeErr(w, http.StatusBadRequest, "请求体格式错误")
		return
	}
	if body.Status != "learning" && body.Status != "done" {
		writeErr(w, http.StatusBadRequest, "status 仅支持 learning / done")
		return
	}
	if body.Score < 0 || body.Score > 100 {
		writeErr(w, http.StatusBadRequest, "score 取值 0-100")
		return
	}
	streak, err := h.store.PutProgress(uid, r.PathValue("lessonId"), body.Status, body.Score)
	if err != nil {
		writeErr(w, http.StatusInternalServerError, "写入进度失败")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"ok": true, "streak": streak})
}

func (h *Handler) postAttempt(w http.ResponseWriter, r *http.Request, uid string) {
	var body struct {
		LessonID   string `json:"lessonId"`
		QuestionID string `json:"questionId"`
		Chosen     int    `json:"chosen"`
		Correct    bool   `json:"correct"`
	}
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 4096)).Decode(&body); err != nil {
		writeErr(w, http.StatusBadRequest, "请求体格式错误")
		return
	}
	if body.LessonID == "" || body.QuestionID == "" {
		writeErr(w, http.StatusBadRequest, "lessonId / questionId 必填")
		return
	}
	streak, err := h.store.RecordAttempt(uid, body.LessonID, body.QuestionID, body.Chosen, body.Correct)
	if err != nil {
		writeErr(w, http.StatusInternalServerError, "记录答题失败")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"ok": true, "streak": streak})
}

func (h *Handler) listWrong(w http.ResponseWriter, r *http.Request, uid string) {
	items, err := h.store.ListWrong(uid)
	if err != nil {
		writeErr(w, http.StatusInternalServerError, "读取错题本失败")
		return
	}
	if items == nil {
		items = []store.Wrong{}
	}
	// 关联本地目录，补全题目与知识点信息，前端可直接渲染
	type enriched struct {
		store.Wrong
		LessonTitle string   `json:"lessonTitle"`
		Prompt      string   `json:"prompt"`
		Options     []string `json:"options"`
		Answer      int      `json:"answer"`
		Explain     string   `json:"explain"`
	}
	out := make([]enriched, 0, len(items))
	for _, it := range items {
		e := enriched{Wrong: it}
		for _, l := range h.lessons {
			if l.ID != it.LessonID {
				continue
			}
			for _, q := range l.Quizzes {
				if q.ID == it.QuestionID {
					e.LessonTitle, e.Prompt, e.Options, e.Answer, e.Explain = l.Title, q.Prompt, q.Options, q.Answer, q.Explain
				}
			}
		}
		out = append(out, e)
	}
	writeJSON(w, http.StatusOK, out)
}

func (h *Handler) dismissWrong(w http.ResponseWriter, r *http.Request, uid string) {
	if err := h.store.DismissWrong(uid, r.PathValue("lessonId"), r.PathValue("questionId")); err != nil {
		writeErr(w, http.StatusInternalServerError, "移除错题失败")
		return
	}
	writeJSON(w, http.StatusOK, map[string]bool{"ok": true})
}

func writeJSON(w http.ResponseWriter, code int, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(code)
	_ = json.NewEncoder(w).Encode(v)
}

func writeErr(w http.ResponseWriter, code int, msg string) {
	writeJSON(w, code, map[string]string{"error": msg})
}

// LoadLessons 解析知识点目录 JSON。
func LoadLessons(path string) ([]Lesson, error) {
	raw, err := os.ReadFile(path)
	if err != nil {
		return nil, errors.New("读取 lessons.json 失败: " + err.Error())
	}
	var ls []Lesson
	if err := json.Unmarshal(raw, &ls); err != nil {
		return nil, errors.New("解析 lessons.json 失败: " + err.Error())
	}
	return ls, nil
}

// CORS 仅放行显式来源白名单（本地开发源与线上域名由环境变量配置）。
func CORS(next http.Handler, origins ...string) http.Handler {
	allowed := make(map[string]bool, len(origins))
	for _, o := range origins {
		if o = strings.TrimSpace(o); o != "" {
			allowed[o] = true
		}
	}
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		origin := r.Header.Get("Origin")
		if allowed[origin] {
			w.Header().Set("Access-Control-Allow-Origin", origin)
			w.Header().Set("Vary", "Origin")
			w.Header().Set("Access-Control-Allow-Headers", "Content-Type, X-User-Id, X-Admin-Token")
			w.Header().Set("Access-Control-Allow-Methods", "GET, PUT, POST, DELETE, OPTIONS")
			w.Header().Set("Access-Control-Allow-Credentials", "true")
		}
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next.ServeHTTP(w, r)
	})
}
