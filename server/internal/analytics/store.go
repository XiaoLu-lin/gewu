// Package analytics 负责页面访问埋点明细的持久化与 PV/UV 聚合查询。
// 与业务表共用同一个 SQLite 连接池，独立建表，不改动旧表结构。
package analytics

import (
	"context"
	"crypto/sha256"
	"database/sql"
	"encoding/hex"
	"fmt"
	"time"
)

const dateLayout = "2006-01-02"

type Event struct {
	EventID   string `json:"eventId"`
	VisitorID string `json:"visitorId"`
	SessionID string `json:"sessionId"`
	Type      string `json:"type"`
	Path      string `json:"path"`
	Referrer  string `json:"referrer"`
	Title     string `json:"title"`
	Target    string `json:"target"`
	UA        string `json:"ua"`
	IPHash    string `json:"ipHash"`
	CreatedAt string `json:"createdAt"`
}

type DayStat struct {
	Date string `json:"date"`
	PV   int    `json:"pv"`
	UV   int    `json:"uv"`
}

type PageStat struct {
	Path string `json:"path"`
	PV   int    `json:"pv"`
	UV   int    `json:"uv"`
}

type TypeStat struct {
	Type  string `json:"type"`
	Count int    `json:"count"`
}

type LessonStat struct {
	Path             string `json:"path"`
	ViewSessions     int    `json:"viewSessions"`
	InteractSessions int    `json:"interactSessions"`
	SubmitSessions   int    `json:"submitSessions"`
	CompleteSessions int    `json:"completeSessions"`
}

type Summary struct {
	Days    int          `json:"days"`
	PV      int          `json:"pv"`
	UV      int          `json:"uv"`
	Events  int          `json:"events"`
	Today   DayStat      `json:"today"`
	Daily   []DayStat    `json:"daily"`
	Pages   []PageStat   `json:"pages"`
	Types   []TypeStat   `json:"types"`
	Lessons []LessonStat `json:"lessons"`
}

type EventFilter struct {
	Limit     int
	Offset    int
	Type      string
	Path      string
	VisitorID string
}

type Store struct {
	db     *sql.DB
	ipSalt string
}

func New(db *sql.DB, ipSalt string) (*Store, error) {
	if db == nil {
		return nil, fmt.Errorf("analytics: nil db")
	}
	s := &Store{db: db, ipSalt: ipSalt}
	if err := s.migrate(); err != nil {
		return nil, err
	}
	return s, nil
}

func (s *Store) migrate() error {
	stmts := []string{
		`CREATE TABLE IF NOT EXISTS analytics_events (
			id          INTEGER PRIMARY KEY AUTOINCREMENT,
			event_id    TEXT NOT NULL UNIQUE,
			visitor_id  TEXT NOT NULL,
			session_id  TEXT NOT NULL DEFAULT '',
			type        TEXT NOT NULL CHECK (type IN ('page_view','click','interact')),
			path        TEXT NOT NULL,
			referrer    TEXT NOT NULL DEFAULT '',
			title       TEXT NOT NULL DEFAULT '',
			target      TEXT NOT NULL DEFAULT '',
			ua          TEXT NOT NULL DEFAULT '',
			ip_hash     TEXT NOT NULL DEFAULT '',
			created_at  TEXT NOT NULL
		)`,
		`CREATE INDEX IF NOT EXISTS idx_analytics_created ON analytics_events(created_at)`,
		`CREATE INDEX IF NOT EXISTS idx_analytics_visitor ON analytics_events(visitor_id, created_at)`,
		`CREATE INDEX IF NOT EXISTS idx_analytics_path ON analytics_events(path, created_at)`,
	}
	for _, q := range stmts {
		if _, err := s.db.Exec(q); err != nil {
			return fmt.Errorf("analytics migrate: %w", err)
		}
	}
	return nil
}

// Record 幂等写入单条事件（event_id 冲突时忽略，避免重试造成重复统计）。
func (s *Store) Record(ctx context.Context, e Event) error {
	if e.CreatedAt == "" {
		e.CreatedAt = time.Now().Format(time.RFC3339)
	}
	_, err := s.db.ExecContext(ctx,
		`INSERT OR IGNORE INTO analytics_events
		 (event_id, visitor_id, session_id, type, path, referrer, title, target, ua, ip_hash, created_at)
		 VALUES(?,?,?,?,?,?,?,?,?,?,?)`,
		e.EventID, e.VisitorID, e.SessionID, e.Type, e.Path,
		e.Referrer, e.Title, e.Target, e.UA, e.IPHash, e.CreatedAt,
	)
	return err
}

// Summary 汇总指定天数内的 PV（page_view 次数）、UV（去重访客）、按日趋势与页面排行。
// UV 口径统一为产生过 page_view 的独立 visitor_id。
func (s *Store) Summary(ctx context.Context, days int) (Summary, error) {
	if days < 1 {
		days = 7
	}
	if days > 90 {
		days = 90
	}
	from := time.Now().AddDate(0, 0, -(days-1)).Format(dateLayout) + "T00:00:00"
	out := Summary{Days: days, Daily: []DayStat{}, Pages: []PageStat{}, Types: []TypeStat{}}

	if err := s.db.QueryRowContext(ctx,
		`SELECT
		   COALESCE(SUM(CASE WHEN type='page_view' THEN 1 ELSE 0 END), 0),
		   COUNT(DISTINCT CASE WHEN type='page_view' THEN visitor_id END),
		   COUNT(*)
		 FROM analytics_events WHERE created_at >= ?`, from,
	).Scan(&out.PV, &out.UV, &out.Events); err != nil {
		return out, err
	}

	byDate := map[string]DayStat{}
	rows, err := s.db.QueryContext(ctx,
		`SELECT substr(created_at,1,10) AS d,
		        SUM(CASE WHEN type='page_view' THEN 1 ELSE 0 END),
		        COUNT(DISTINCT CASE WHEN type='page_view' THEN visitor_id END)
		 FROM analytics_events WHERE created_at >= ? GROUP BY d`, from)
	if err != nil {
		return out, err
	}
	for rows.Next() {
		var st DayStat
		if err := rows.Scan(&st.Date, &st.PV, &st.UV); err != nil {
			rows.Close()
			return out, err
		}
		byDate[st.Date] = st
	}
	if err := rows.Err(); err != nil {
		rows.Close()
		return out, err
	}
	rows.Close()

	for i := days - 1; i >= 0; i-- {
		date := time.Now().AddDate(0, 0, -i).Format(dateLayout)
		if st, ok := byDate[date]; ok {
			out.Daily = append(out.Daily, st)
		} else {
			out.Daily = append(out.Daily, DayStat{Date: date})
		}
	}
	out.Today = out.Daily[len(out.Daily)-1]

	pageRows, err := s.db.QueryContext(ctx,
		`SELECT path,
		        SUM(CASE WHEN type='page_view' THEN 1 ELSE 0 END) AS pv,
		        COUNT(DISTINCT CASE WHEN type='page_view' THEN visitor_id END) AS uv
		 FROM analytics_events WHERE created_at >= ?
		 GROUP BY path HAVING pv > 0 ORDER BY pv DESC, uv DESC LIMIT 20`, from)
	if err != nil {
		return out, err
	}
	for pageRows.Next() {
		var p PageStat
		if err := pageRows.Scan(&p.Path, &p.PV, &p.UV); err != nil {
			pageRows.Close()
			return out, err
		}
		out.Pages = append(out.Pages, p)
	}
	if err := pageRows.Err(); err != nil {
		pageRows.Close()
		return out, err
	}
	pageRows.Close()

	typeRows, err := s.db.QueryContext(ctx,
		`SELECT type, COUNT(*) FROM analytics_events WHERE created_at >= ? GROUP BY type ORDER BY COUNT(*) DESC`, from)
	if err != nil {
		return out, err
	}
	defer typeRows.Close()
	for typeRows.Next() {
		var t TypeStat
		if err := typeRows.Scan(&t.Type, &t.Count); err != nil {
			return out, err
		}
		out.Types = append(out.Types, t)
	}
	if err := typeRows.Err(); err != nil {
		return out, err
	}
	typeRows.Close()

	lessonRows, err := s.db.QueryContext(ctx,
		`SELECT path,
		        COUNT(DISTINCT CASE WHEN type='page_view' THEN session_id END) AS views,
		        COUNT(DISTINCT CASE WHEN type='interact' AND target='lesson_experiment_started' THEN session_id END) AS interactions,
		        COUNT(DISTINCT CASE WHEN type='interact' AND target='lesson_quiz_submitted' THEN session_id END) AS submissions,
		        COUNT(DISTINCT CASE WHEN type='interact' AND target='lesson_quiz_completed' THEN session_id END) AS completions
		 FROM analytics_events
		 WHERE created_at >= ? AND path LIKE '/lesson/%' AND session_id <> ''
		 GROUP BY path
		 HAVING views + interactions + submissions + completions > 0
		 ORDER BY views DESC, interactions DESC, path`, from)
	if err != nil {
		return out, err
	}
	defer lessonRows.Close()
	out.Lessons = []LessonStat{}
	for lessonRows.Next() {
		var lesson LessonStat
		if err := lessonRows.Scan(&lesson.Path, &lesson.ViewSessions, &lesson.InteractSessions, &lesson.SubmitSessions, &lesson.CompleteSessions); err != nil {
			return out, err
		}
		out.Lessons = append(out.Lessons, lesson)
	}
	return out, lessonRows.Err()
}

// Events 按时间倒序返回明细日志与符合条件的总数。
func (s *Store) Events(ctx context.Context, f EventFilter) ([]Event, int, error) {
	if f.Limit < 1 {
		f.Limit = 50
	}
	if f.Limit > 200 {
		f.Limit = 200
	}
	if f.Offset < 0 {
		f.Offset = 0
	}
	where := "WHERE 1=1"
	args := []any{}
	if f.Type != "" {
		where += " AND type = ?"
		args = append(args, f.Type)
	}
	if f.Path != "" {
		where += " AND path = ?"
		args = append(args, f.Path)
	}
	if f.VisitorID != "" {
		where += " AND visitor_id = ?"
		args = append(args, f.VisitorID)
	}

	var total int
	if err := s.db.QueryRowContext(ctx, "SELECT COUNT(*) FROM analytics_events "+where, args...).Scan(&total); err != nil {
		return nil, 0, err
	}

	q := `SELECT event_id, visitor_id, session_id, type, path, referrer, title, target, ua, ip_hash, created_at
	      FROM analytics_events ` + where + ` ORDER BY id DESC LIMIT ? OFFSET ?`
	rows, err := s.db.QueryContext(ctx, q, append(args, f.Limit, f.Offset)...)
	if err != nil {
		return nil, 0, err
	}
	defer rows.Close()
	out := []Event{}
	for rows.Next() {
		var e Event
		if err := rows.Scan(&e.EventID, &e.VisitorID, &e.SessionID, &e.Type, &e.Path,
			&e.Referrer, &e.Title, &e.Target, &e.UA, &e.IPHash, &e.CreatedAt); err != nil {
			return nil, 0, err
		}
		out = append(out, e)
	}
	return out, total, rows.Err()
}

// HashIP 使用启动期随机盐单向哈希 IP，不落明文地址。
func (s *Store) HashIP(ip string) string {
	if ip == "" {
		return ""
	}
	sum := sha256.Sum256([]byte(s.ipSalt + "|" + ip))
	return hex.EncodeToString(sum[:])[:16]
}

// Prune 删除超过 keepDays 天的明细并对 WAL 做截断检查点，防止长期运行无限膨胀。
func (s *Store) Prune(ctx context.Context, keepDays int) (int64, error) {
	if keepDays < 1 {
		keepDays = 90
	}
	cutoff := time.Now().AddDate(0, 0, -keepDays).Format(dateLayout) + "T00:00:00"
	res, err := s.db.ExecContext(ctx, `DELETE FROM analytics_events WHERE created_at < ?`, cutoff)
	if err != nil {
		return 0, err
	}
	n, err := res.RowsAffected()
	if err != nil {
		return 0, err
	}
	var busy, logFrames, checkpointed int
	_ = s.db.QueryRowContext(ctx, `PRAGMA wal_checkpoint(TRUNCATE)`).Scan(&busy, &logFrames, &checkpointed)
	return n, nil
}
