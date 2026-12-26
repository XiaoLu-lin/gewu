package analytics

import (
	"bytes"
	"context"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"testing"
	"time"

	"gewu/server/internal/store"
)

func newTestAnalytics(t *testing.T) (*Store, *Handler) {
	t.Helper()
	st, err := store.Open(filepath.Join(t.TempDir(), "test.db"))
	if err != nil {
		t.Fatalf("open store: %v", err)
	}
	t.Cleanup(func() { st.Close() })
	a, err := New(st.DB(), "test-salt")
	if err != nil {
		t.Fatalf("open analytics: %v", err)
	}
	return a, NewHandler(a, "secret-token")
}

func TestRecordIdempotentAndSummary(t *testing.T) {
	a, _ := newTestAnalytics(t)
	ctx := context.Background()
	today := time.Now().Format(time.RFC3339)
	yesterday := time.Now().AddDate(0, 0, -1).Format(time.RFC3339)
	events := []Event{
		{EventID: "e1", VisitorID: "visitor-0001", Type: "page_view", Path: "/", CreatedAt: today},
		{EventID: "e1", VisitorID: "visitor-0001", Type: "page_view", Path: "/", CreatedAt: today}, // 重复
		{EventID: "e2", VisitorID: "visitor-0001", Type: "page_view", Path: "/lesson/parabola-lab", CreatedAt: today},
		{EventID: "e3", VisitorID: "visitor-0002", Type: "page_view", Path: "/", CreatedAt: today},
		{EventID: "e4", VisitorID: "visitor-0002", Type: "click", Path: "/", Target: "search", CreatedAt: today},
		{EventID: "e5", VisitorID: "visitor-0003", Type: "page_view", Path: "/", CreatedAt: yesterday},
	}
	for _, e := range events {
		if err := a.Record(ctx, e); err != nil {
			t.Fatal(err)
		}
	}
	sum, err := a.Summary(ctx, 7)
	if err != nil {
		t.Fatal(err)
	}
	if sum.PV != 4 || sum.UV != 3 || sum.Events != 5 {
		t.Fatalf("PV/UV/Events 期望 4/3/5，得到 %d/%d/%d", sum.PV, sum.UV, sum.Events)
	}
	if len(sum.Daily) != 7 || sum.Daily[6].Date != today[:10] || sum.Daily[6].PV != 3 || sum.Daily[6].UV != 2 {
		t.Fatalf("按日趋势异常: %+v", sum.Daily)
	}
	if len(sum.Pages) != 2 || sum.Pages[0].Path != "/" || sum.Pages[0].PV != 3 || sum.Pages[0].UV != 3 {
		t.Fatalf("页面排行异常: %+v", sum.Pages)
	}
	if len(sum.Types) != 2 || sum.Types[0].Type != "page_view" || sum.Types[0].Count != 4 {
		t.Fatalf("事件类型统计异常: %+v", sum.Types)
	}
}

func TestEventsFilterAndHashIP(t *testing.T) {
	a, _ := newTestAnalytics(t)
	ctx := context.Background()
	for _, e := range []Event{
		{EventID: "e1", VisitorID: "visitor-0001", Type: "page_view", Path: "/"},
		{EventID: "e2", VisitorID: "visitor-0001", Type: "click", Path: "/lesson/a"},
		{EventID: "e3", VisitorID: "visitor-0002", Type: "page_view", Path: "/lesson/a"},
	} {
		if err := a.Record(ctx, e); err != nil {
			t.Fatal(err)
		}
	}
	items, total, err := a.Events(ctx, EventFilter{Limit: 10, Type: "click"})
	if err != nil {
		t.Fatal(err)
	}
	if total != 1 || len(items) != 1 || items[0].EventID != "e2" {
		t.Fatalf("按类型过滤失败: total=%d items=%+v", total, items)
	}
	items, total, err = a.Events(ctx, EventFilter{Limit: 1, Offset: 1, Path: "/lesson/a"})
	if err != nil {
		t.Fatal(err)
	}
	if total != 2 || len(items) != 1 || items[0].EventID != "e2" {
		t.Fatalf("分页过滤失败: total=%d items=%+v", total, items)
	}
	h1, h2 := a.HashIP("1.2.3.4"), a.HashIP("1.2.3.4")
	if h1 != h2 || len(h1) != 16 || h1 == "1.2.3.4" {
		t.Fatalf("IP 哈希不稳定或泄露明文: %q", h1)
	}
}

func TestHandlerCollectAndAdminAuth(t *testing.T) {
	_, h := newTestAnalytics(t)
	mux := http.NewServeMux()
	h.Register(mux)

	payload, _ := json.Marshal(map[string]any{
		"type": "page_view", "path": "/lesson/parabola-lab", "sessionId": "sess-00000001", "target": "hero",
	})
	req := httptest.NewRequest(http.MethodPost, "/api/v1/analytics/collect", bytes.NewReader(payload))
	rec := httptest.NewRecorder()
	mux.ServeHTTP(rec, req)
	if rec.Code != http.StatusNoContent {
		t.Fatalf("collect 期望 204，得到 %d", rec.Code)
	}
	if len(rec.Result().Cookies()) != 1 || rec.Result().Cookies()[0].Name != visitorCookie {
		t.Fatalf("首次上报应下发访客 Cookie: %+v", rec.Result().Cookies())
	}
	vid := rec.Result().Cookies()[0].Value

	// 复用 Cookie 再报一次 click
	click, _ := json.Marshal(map[string]any{"type": "click", "path": "/", "target": "search"})
	req = httptest.NewRequest(http.MethodPost, "/api/v1/analytics/collect", bytes.NewReader(click))
	req.AddCookie(&http.Cookie{Name: visitorCookie, Value: vid})
	rec = httptest.NewRecorder()
	mux.ServeHTTP(rec, req)
	if rec.Code != http.StatusNoContent || len(rec.Result().Cookies()) != 0 {
		t.Fatalf("二次上报应复用 Cookie，code=%d cookies=%+v", rec.Code, rec.Result().Cookies())
	}

	// 非法路径 400
	bad, _ := json.Marshal(map[string]any{"type": "page_view", "path": "not-a-path"})
	rec = httptest.NewRecorder()
	mux.ServeHTTP(rec, httptest.NewRequest(http.MethodPost, "/api/v1/analytics/collect", bytes.NewReader(bad)))
	if rec.Code != http.StatusBadRequest {
		t.Fatalf("非法路径期望 400，得到 %d", rec.Code)
	}

	// 管理端点无 token 401
	rec = httptest.NewRecorder()
	mux.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/api/v1/analytics/summary?days=7", nil))
	if rec.Code != http.StatusUnauthorized {
		t.Fatalf("无 token 期望 401，得到 %d", rec.Code)
	}

	// 正确 token 可查汇总与明细
	req = httptest.NewRequest(http.MethodGet, "/api/v1/analytics/summary?days=7", nil)
	req.Header.Set("X-Admin-Token", "secret-token")
	rec = httptest.NewRecorder()
	mux.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("summary 期望 200，得到 %d", rec.Code)
	}
	var sum Summary
	if err := json.Unmarshal(rec.Body.Bytes(), &sum); err != nil {
		t.Fatal(err)
	}
	if sum.PV != 1 || sum.Events != 2 || sum.UV != 1 {
		t.Fatalf("汇总不符合预期: %+v", sum)
	}

	req = httptest.NewRequest(http.MethodGet, "/api/v1/analytics/events?limit=10", nil)
	req.Header.Set("X-Admin-Token", "secret-token")
	rec = httptest.NewRecorder()
	mux.ServeHTTP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("events 期望 200，得到 %d", rec.Code)
	}
}

func TestAdminRateLimit(t *testing.T) {
	_, h := newTestAnalytics(t)
	mux := http.NewServeMux()
	h.Register(mux)
	for i := 1; i <= adminRatePerMinute+2; i++ {
		req := httptest.NewRequest(http.MethodGet, "/api/v1/analytics/summary?days=7", nil)
		req.Header.Set("X-Admin-Token", "secret-token")
		rec := httptest.NewRecorder()
		mux.ServeHTTP(rec, req)
		want := http.StatusOK
		if i > adminRatePerMinute {
			want = http.StatusTooManyRequests
		}
		if rec.Code != want {
			t.Fatalf("第 %d 次管理请求期望 %d，得到 %d", i, want, rec.Code)
		}
	}
}

func TestPruneOldEvents(t *testing.T) {
	a, _ := newTestAnalytics(t)
	ctx := context.Background()
	old := time.Now().AddDate(0, 0, -100).Format(time.RFC3339)
	for _, e := range []Event{
		{EventID: "e-old", VisitorID: "visitor-0001", Type: "page_view", Path: "/", CreatedAt: old},
		{EventID: "e-new", VisitorID: "visitor-0001", Type: "page_view", Path: "/", CreatedAt: time.Now().Format(time.RFC3339)},
	} {
		if err := a.Record(ctx, e); err != nil {
			t.Fatal(err)
		}
	}
	n, err := a.Prune(ctx, 90)
	if err != nil {
		t.Fatal(err)
	}
	if n != 1 {
		t.Fatalf("期望清理 1 条过期事件，得到 %d", n)
	}
	items, total, err := a.Events(ctx, EventFilter{Limit: 10})
	if err != nil {
		t.Fatal(err)
	}
	if total != 1 || len(items) != 1 || items[0].EventID != "e-new" {
		t.Fatalf("清理后应仅剩 e-new，得到 total=%d items=%+v", total, items)
	}
}

func TestLessonSummaryCountsDistinctSessions(t *testing.T) {
	a, _ := newTestAnalytics(t)
	ctx := context.Background()
	now := time.Now().Format(time.RFC3339)
	path := "/lesson/parabola-lab"
	events := []Event{
		{EventID: "v1", SessionID: "session-1", Path: path, Type: "page_view"},
		{EventID: "v2", SessionID: "session-1", Path: path, Type: "page_view"},
		{EventID: "v3", SessionID: "session-2", Path: path, Type: "page_view"},
		{EventID: "i1", SessionID: "session-1", Path: path, Type: "interact", Target: "lesson_experiment_started"},
		{EventID: "i2", SessionID: "session-1", Path: path, Type: "interact", Target: "lesson_quiz_submitted"},
		{EventID: "i3", SessionID: "session-1", Path: path, Type: "interact", Target: "lesson_quiz_submitted"},
		{EventID: "i4", SessionID: "session-1", Path: path, Type: "interact", Target: "lesson_quiz_completed"},
		{EventID: "c1", SessionID: "session-2", Path: path, Type: "click", Target: "lesson_quiz_completed"},
	}
	for _, event := range events {
		event.CreatedAt = now
		event.VisitorID = "visitor-1"
		if err := a.Record(ctx, event); err != nil {
			t.Fatal(err)
		}
	}
	summary, err := a.Summary(ctx, 7)
	if err != nil {
		t.Fatal(err)
	}
	want := LessonStat{Path: path, ViewSessions: 2, InteractSessions: 1, SubmitSessions: 1, CompleteSessions: 1}
	if len(summary.Lessons) != 1 || summary.Lessons[0] != want {
		t.Fatalf("课程参与统计期望 %+v，得到 %+v", want, summary.Lessons)
	}
}
