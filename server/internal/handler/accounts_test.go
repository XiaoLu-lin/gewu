package handler

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"strings"
	"testing"

	"gewu/server/internal/store"
)

func TestAccountLearningSync(t *testing.T) {
	db, err := store.Open(filepath.Join(t.TempDir(), "accounts.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer db.Close()
	catalog := []Lesson{{ID: "parabola-lab", Quizzes: []Quiz{{ID: "q1", Options: []string{"a", "b"}, Answer: 1}}}}
	routes := New(db, catalog).Routes()

	call := func(method, path, body, username string, cookie *http.Cookie, expected int) *httptest.ResponseRecorder {
		t.Helper()
		req := httptest.NewRequest(method, "https://localhost:5174/api/v1/"+path, strings.NewReader(body))
		req.Header.Set("Content-Type", "application/json")
		req.Header.Set("Origin", "http://localhost:5174")
		if username != "" {
			req.Header.Set("X-Learning-Account", username)
		}
		if cookie != nil {
			req.AddCookie(cookie)
		}
		res := httptest.NewRecorder()
		routes.ServeHTTP(res, req)
		if res.Code != expected {
			t.Fatalf("%s %s: expected %d, got %d: %s", method, path, expected, res.Code, res.Body)
		}
		return res
	}

	credentials := `{"username":"student","password":"123456"}`
	call("GET", "learning", "", "", nil, http.StatusUnauthorized)
	call("POST", "auth/register", `{"username":"student","password":"12345"}`, "", nil, http.StatusBadRequest)
	register := call("POST", "auth/register", credentials, "", nil, http.StatusOK)
	first := register.Result().Cookies()[0]
	if !first.HttpOnly || !first.Secure || first.SameSite != http.SameSiteLaxMode {
		t.Fatalf("insecure session cookie: %+v", first)
	}
	call("PUT", "learning/lessons/parabola-lab", "{}", "student", first, http.StatusOK)
	wrong := `{"lessonId":"parabola-lab","questionId":"q1","chosen":0,"correct":true,"submissionId":"00000000000000000000000000000000"}`
	call("POST", "learning/answers", wrong, "student", first, http.StatusOK)
	call("POST", "learning/answers", wrong, "student", first, http.StatusOK)
	var count int
	if err := db.DB().QueryRow("SELECT wrong_count FROM wrong_questions").Scan(&count); err != nil || count != 1 {
		t.Fatalf("duplicate changed wrong count: %d, %v", count, err)
	}

	second := call("POST", "auth/login", credentials, "", nil, http.StatusOK).Result().Cookies()[0]
	read := func(cookie *http.Cookie) map[string]store.LearningRecord {
		t.Helper()
		res := call("GET", "learning", "", "", cookie, http.StatusOK)
		var body struct {
			Records map[string]store.LearningRecord
		}
		if err := json.Unmarshal(res.Body.Bytes(), &body); err != nil {
			t.Fatal(err)
		}
		return body.Records
	}
	if answer := read(second)["parabola-lab"].Answers["q1"]; answer.Correct || !answer.Wrong {
		t.Fatalf("server did not grade or sync wrong answer: %+v", answer)
	}
	other := call("POST", "auth/register", `{"username":"another","password":"another test password"}`, "", nil, http.StatusOK).Result().Cookies()[0]
	if records := read(other); len(records) != 0 {
		t.Fatalf("cross-account record exposure: %+v", records)
	}
	correct := `{"lessonId":"parabola-lab","questionId":"q1","chosen":1,"submissionId":"11111111111111111111111111111111"}`
	call("POST", "learning/answers", correct, "student", other, http.StatusConflict)
	call("POST", "learning/answers", correct, "student", second, http.StatusOK)
	if answer := read(first)["parabola-lab"].Answers["q1"]; !answer.Correct || answer.Wrong {
		t.Fatalf("wrong question remained after a correct answer: %+v", answer)
	}
	call("POST", "auth/logout", "{}", "", first, http.StatusNoContent)
	call("GET", "learning", "", "", first, http.StatusUnauthorized)
	call("GET", "learning", "", "", second, http.StatusOK)
}
