package analytics

import (
	"crypto/rand"
	"crypto/subtle"
	"encoding/hex"
	"encoding/json"
	"net"
	"net/http"
	"regexp"
	"strconv"
	"strings"
	"sync"
	"time"
)

const (
	visitorCookie      = "gw_vid"
	maxBodyBytes       = 4096
	ratePerMinute      = 180
	adminRatePerMinute = 30
)

var (
	idRe   = regexp.MustCompile(`^[A-Za-z0-9_-]{8,64}$`)
	pathRe = regexp.MustCompile(`^/[^\s]{0,255}$`)
)

// Handler 提供埋点上报与受口令保护的管理查询端点。
type Handler struct {
	store      *Store
	adminToken string
	mu         sync.Mutex
	windows    map[string]window
}

type window struct {
	count int
	reset time.Time
}

func NewHandler(st *Store, adminToken string) *Handler {
	return &Handler{
		store:      st,
		adminToken: adminToken,
		windows:    make(map[string]window),
	}
}

// Register 将统计端点挂到现有 http.ServeMux，不改动业务路由。
func (h *Handler) Register(mux *http.ServeMux) {
	mux.HandleFunc("POST /api/v1/analytics/collect", h.collect)
	mux.HandleFunc("GET /api/v1/analytics/summary", h.requireAdmin(h.summary))
	mux.HandleFunc("GET /api/v1/analytics/events", h.requireAdmin(h.events))
}

type collectBody struct {
	EventID   string `json:"eventId"`
	Type      string `json:"type"`
	Path      string `json:"path"`
	Referrer  string `json:"referrer"`
	Title     string `json:"title"`
	Target    string `json:"target"`
	SessionID string `json:"sessionId"`
}

func (h *Handler) collect(w http.ResponseWriter, r *http.Request) {
	if !h.allow("api:"+clientIP(r), ratePerMinute) {
		w.Header().Set("Retry-After", "60")
		w.WriteHeader(http.StatusTooManyRequests)
		return
	}
	var body collectBody
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxBodyBytes)).Decode(&body); err != nil {
		w.WriteHeader(http.StatusBadRequest)
		return
	}
	if body.Type != "page_view" && body.Type != "click" && body.Type != "interact" {
		w.WriteHeader(http.StatusBadRequest)
		return
	}
	if !pathRe.MatchString(body.Path) {
		w.WriteHeader(http.StatusBadRequest)
		return
	}
	sessionID := trim(body.SessionID, 64)
	if sessionID != "" && !idRe.MatchString(sessionID) {
		sessionID = ""
	}
	eventID := trim(body.EventID, 64)
	if !idRe.MatchString(eventID) {
		eventID = randomID()
	}
	visitorID := h.visitorID(w, r)

	e := Event{
		EventID:   eventID,
		VisitorID: visitorID,
		SessionID: sessionID,
		Type:      body.Type,
		Path:      body.Path,
		Referrer:  trim(body.Referrer, 256),
		Title:     trim(body.Title, 128),
		Target:    trim(body.Target, 128),
		UA:        trim(r.UserAgent(), 256),
		IPHash:    h.store.HashIP(clientIP(r)),
		CreatedAt: time.Now().Format(time.RFC3339),
	}
	if err := h.store.Record(r.Context(), e); err != nil {
		w.WriteHeader(http.StatusInternalServerError)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (h *Handler) summary(w http.ResponseWriter, r *http.Request) {
	days, err := strconv.Atoi(r.URL.Query().Get("days"))
	if err != nil || days < 1 {
		days = 7
	}
	out, err := h.store.Summary(r.Context(), days)
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "统计查询失败"})
		return
	}
	writeJSON(w, http.StatusOK, out)
}

func (h *Handler) events(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	limit, _ := strconv.Atoi(q.Get("limit"))
	offset, _ := strconv.Atoi(q.Get("offset"))
	items, total, err := h.store.Events(r.Context(), EventFilter{
		Limit:     limit,
		Offset:    offset,
		Type:      trim(q.Get("type"), 32),
		Path:      trim(q.Get("path"), 256),
		VisitorID: trim(q.Get("visitorId"), 64),
	})
	if err != nil {
		writeJSON(w, http.StatusInternalServerError, map[string]string{"error": "日志查询失败"})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"items": items, "total": total})
}

func (h *Handler) requireAdmin(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if !h.allow("admin:"+clientIP(r), adminRatePerMinute) {
			w.Header().Set("Retry-After", "60")
			writeJSON(w, http.StatusTooManyRequests, map[string]string{"error": "请求过于频繁"})
			return
		}
		token := r.Header.Get("X-Admin-Token")
		if h.adminToken == "" || subtle.ConstantTimeCompare([]byte(token), []byte(h.adminToken)) != 1 {
			writeJSON(w, http.StatusUnauthorized, map[string]string{"error": "管理口令无效"})
			return
		}
		next(w, r)
	}
}

func (h *Handler) visitorID(w http.ResponseWriter, r *http.Request) string {
	if c, err := r.Cookie(visitorCookie); err == nil && idRe.MatchString(c.Value) {
		return c.Value
	}
	id := randomID()
	secure := r.TLS != nil || strings.EqualFold(r.Header.Get("X-Forwarded-Proto"), "https")
	http.SetCookie(w, &http.Cookie{
		Name:     visitorCookie,
		Value:    id,
		Path:     "/",
		MaxAge:   365 * 24 * 3600,
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
		Secure:   secure,
	})
	return id
}

// allow 按 key（来源前缀 + IP）固定窗口限流，避免埋点刷库与管理口令爆破。
func (h *Handler) allow(key string, limit int) bool {
	now := time.Now()
	h.mu.Lock()
	defer h.mu.Unlock()
	if len(h.windows) > 1000 {
		for k, v := range h.windows {
			if now.After(v.reset) {
				delete(h.windows, k)
			}
		}
	}
	w, ok := h.windows[key]
	if !ok || now.After(w.reset) {
		h.windows[key] = window{count: 1, reset: now.Add(time.Minute)}
		return true
	}
	if w.count >= limit {
		return false
	}
	w.count++
	h.windows[key] = w
	return true
}

func clientIP(r *http.Request) string {
	if v := strings.TrimSpace(r.Header.Get("X-Real-IP")); v != "" {
		return v
	}
	if v := strings.TrimSpace(r.Header.Get("X-Forwarded-For")); v != "" {
		return strings.TrimSpace(strings.Split(v, ",")[0])
	}
	host, _, err := net.SplitHostPort(r.RemoteAddr)
	if err != nil {
		return r.RemoteAddr
	}
	return host
}

func randomID() string {
	b := make([]byte, 16)
	if _, err := rand.Read(b); err != nil {
		return strconv.FormatInt(time.Now().UnixNano(), 36)
	}
	return hex.EncodeToString(b)
}

func trim(s string, max int) string {
	s = strings.TrimSpace(s)
	if len(s) > max {
		return s[:max]
	}
	return s
}

func writeJSON(w http.ResponseWriter, code int, v any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(code)
	_ = json.NewEncoder(w).Encode(v)
}
