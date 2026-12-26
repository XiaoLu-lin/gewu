package store

import (
	"path/filepath"
	"testing"
)

func newTestStore(t *testing.T) *Store {
	t.Helper()
	s, err := Open(filepath.Join(t.TempDir(), "test.db"))
	if err != nil {
		t.Fatalf("open: %v", err)
	}
	t.Cleanup(func() { s.Close() })
	if err := s.EnsureUser("device-00000001"); err != nil {
		t.Fatalf("ensure user: %v", err)
	}
	return s
}

func TestPutProgressKeepsBestScoreAndDone(t *testing.T) {
	s := newTestStore(t)
	if _, err := s.PutProgress("device-00000001", "parabola-lab", "learning", 60); err != nil {
		t.Fatal(err)
	}
	if _, err := s.PutProgress("device-00000001", "parabola-lab", "done", 90); err != nil {
		t.Fatal(err)
	}
	// 更低分与降级状态不应覆盖历史最优
	if _, err := s.PutProgress("device-00000001", "parabola-lab", "learning", 40); err != nil {
		t.Fatal(err)
	}
	items, _, err := s.GetProgress("device-00000001")
	if err != nil {
		t.Fatal(err)
	}
	if len(items) != 1 || items[0].Status != "done" || items[0].BestScore != 90 {
		t.Fatalf("期望 done/90，得到 %+v", items)
	}
}

func TestWrongQuestionsLifecycle(t *testing.T) {
	s := newTestStore(t)
	uid := "device-00000001"
	if _, err := s.RecordAttempt(uid, "rational-line", "rational-line:q1", 0, false); err != nil {
		t.Fatal(err)
	}
	if _, err := s.RecordAttempt(uid, "rational-line", "rational-line:q1", 2, false); err != nil {
		t.Fatal(err)
	}
	wrongs, err := s.ListWrong(uid)
	if err != nil {
		t.Fatal(err)
	}
	if len(wrongs) != 1 || wrongs[0].WrongCount != 2 || wrongs[0].LastChosen != 2 {
		t.Fatalf("错题聚合错误: %+v", wrongs)
	}
	// 答对自动移出错题本
	if _, err := s.RecordAttempt(uid, "rational-line", "rational-line:q1", 1, true); err != nil {
		t.Fatal(err)
	}
	wrongs, _ = s.ListWrong(uid)
	if len(wrongs) != 0 {
		t.Fatalf("答对后错题未清除: %+v", wrongs)
	}
}

func TestStreak(t *testing.T) {
	s := newTestStore(t)
	uid := "device-00000001"
	st, err := s.PutProgress(uid, "number-detective", "done", 100)
	if err != nil {
		t.Fatal(err)
	}
	if st.Days != 1 {
		t.Fatalf("首次打卡应为 1 天，得到 %d", st.Days)
	}
	// 同一天重复活动不叠加
	st, err = s.PutProgress(uid, "rational-line", "done", 100)
	if err != nil {
		t.Fatal(err)
	}
	if st.Days != 1 {
		t.Fatalf("同日重复应仍为 1 天，得到 %d", st.Days)
	}
}
