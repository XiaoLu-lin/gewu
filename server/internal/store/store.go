// Package store 封装 SQLite 持久层：用户、学习进度、答题记录、错题、连续天数。
package store

import (
	"database/sql"
	"errors"
	"fmt"
	"time"

	_ "modernc.org/sqlite"
)

const dateLayout = "2006-01-02"

type Store struct {
	db *sql.DB
}

type Progress struct {
	LessonID  string `json:"lessonId"`
	Status    string `json:"status"`
	BestScore int    `json:"bestScore"`
	UpdatedAt string `json:"updatedAt"`
}

type Streak struct {
	LastDate string `json:"lastDate"`
	Days     int    `json:"days"`
}

type Wrong struct {
	LessonID   string `json:"lessonId"`
	QuestionID string `json:"questionId"`
	WrongCount int    `json:"wrongCount"`
	LastChosen int    `json:"lastChosen"`
	UpdatedAt  string `json:"updatedAt"`
}

func Open(path string) (*Store, error) {
	db, err := sql.Open("sqlite", path)
	if err != nil {
		return nil, err
	}
	db.SetMaxOpenConns(1) // SQLite 单写者，避免锁竞争
	if _, err := db.Exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;`); err != nil {
		return nil, err
	}
	s := &Store{db: db}
	if err := s.migrate(); err != nil {
		return nil, err
	}
	return s, nil
}

func (s *Store) Close() error { return s.db.Close() }

// DB 暴露底层连接池，供同库的其他业务包（如 analytics）复用迁移与事务配置。
func (s *Store) DB() *sql.DB { return s.db }

func (s *Store) migrate() error {
	stmts := []string{
		`CREATE TABLE IF NOT EXISTS users (
			id         TEXT PRIMARY KEY,
			created_at TEXT NOT NULL
		)`,
		`CREATE TABLE IF NOT EXISTS accounts (
			user_id TEXT PRIMARY KEY REFERENCES users(id), username TEXT NOT NULL UNIQUE,
			salt BLOB NOT NULL, password_hash BLOB NOT NULL
		)`,
		`CREATE TABLE IF NOT EXISTS account_sessions (
			token_hash BLOB PRIMARY KEY, user_id TEXT NOT NULL REFERENCES accounts(user_id), expires_at INTEGER NOT NULL
		)`,
		`CREATE INDEX IF NOT EXISTS idx_sessions_expiry ON account_sessions(expires_at)`,
		`CREATE TABLE IF NOT EXISTS learning_submissions (
			user_id TEXT NOT NULL REFERENCES users(id), submission_id TEXT NOT NULL,
			PRIMARY KEY (user_id, submission_id)
		)`,
		`CREATE TABLE IF NOT EXISTS progress (
			user_id    TEXT NOT NULL REFERENCES users(id),
			lesson_id  TEXT NOT NULL,
			status     TEXT NOT NULL CHECK (status IN ('learning','done')),
			best_score INTEGER NOT NULL DEFAULT 0,
			updated_at TEXT NOT NULL,
			PRIMARY KEY (user_id, lesson_id)
		)`,
		`CREATE TABLE IF NOT EXISTS quiz_attempts (
			id          INTEGER PRIMARY KEY AUTOINCREMENT,
			user_id     TEXT NOT NULL REFERENCES users(id),
			lesson_id   TEXT NOT NULL,
			question_id TEXT NOT NULL,
			chosen      INTEGER NOT NULL,
			correct     INTEGER NOT NULL CHECK (correct IN (0,1)),
			created_at  TEXT NOT NULL
		)`,
		`CREATE INDEX IF NOT EXISTS idx_attempts_user ON quiz_attempts(user_id, lesson_id, question_id)`,
		`CREATE TABLE IF NOT EXISTS wrong_questions (
			user_id     TEXT NOT NULL REFERENCES users(id),
			lesson_id   TEXT NOT NULL,
			question_id TEXT NOT NULL,
			wrong_count INTEGER NOT NULL DEFAULT 1,
			last_chosen INTEGER NOT NULL DEFAULT -1,
			updated_at  TEXT NOT NULL,
			PRIMARY KEY (user_id, lesson_id, question_id)
		)`,
		`CREATE TABLE IF NOT EXISTS streaks (
			user_id   TEXT PRIMARY KEY REFERENCES users(id),
			last_date TEXT NOT NULL,
			days      INTEGER NOT NULL DEFAULT 0
		)`,
	}
	for _, q := range stmts {
		if _, err := s.db.Exec(q); err != nil {
			return fmt.Errorf("migrate: %w", err)
		}
	}
	return nil
}

// EnsureUser 幂等注册用户（匿名设备 ID 首见即建）。
func (s *Store) EnsureUser(id string) error {
	_, err := s.db.Exec(
		`INSERT INTO users(id, created_at) VALUES(?, ?) ON CONFLICT(id) DO NOTHING`,
		id, now(),
	)
	return err
}

func (s *Store) GetProgress(userID string) ([]Progress, Streak, error) {
	rows, err := s.db.Query(
		`SELECT lesson_id, status, best_score, updated_at FROM progress WHERE user_id = ? ORDER BY updated_at DESC`,
		userID,
	)
	if err != nil {
		return nil, Streak{}, err
	}
	defer rows.Close()
	var items []Progress
	for rows.Next() {
		var p Progress
		if err := rows.Scan(&p.LessonID, &p.Status, &p.BestScore, &p.UpdatedAt); err != nil {
			return nil, Streak{}, err
		}
		items = append(items, p)
	}
	streak, err := s.getStreak(userID)
	if err != nil {
		return nil, Streak{}, err
	}
	return items, streak, nil
}

func (s *Store) getStreak(userID string) (Streak, error) {
	var st Streak
	err := s.db.QueryRow(`SELECT last_date, days FROM streaks WHERE user_id = ?`, userID).Scan(&st.LastDate, &st.Days)
	if errors.Is(err, sql.ErrNoRows) {
		return Streak{}, nil
	}
	return st, err
}

// PutProgress 幂等写入进度：状态取更高者（done > learning），分数取历史最高。
func (s *Store) PutProgress(userID, lessonID, status string, score int) (Streak, error) {
	tx, err := s.db.Begin()
	if err != nil {
		return Streak{}, err
	}
	defer tx.Rollback()

	var oldStatus string
	var oldScore int
	err = tx.QueryRow(`SELECT status, best_score FROM progress WHERE user_id=? AND lesson_id=?`, userID, lessonID).
		Scan(&oldStatus, &oldScore)
	newStatus := status
	if errors.Is(err, sql.ErrNoRows) {
		// 新记录
	} else if err != nil {
		return Streak{}, err
	} else if oldStatus == "done" {
		newStatus = "done"
	}
	newScore := max(oldScore, score)

	if _, err := tx.Exec(
		`INSERT INTO progress(user_id, lesson_id, status, best_score, updated_at) VALUES(?,?,?,?,?)
		 ON CONFLICT(user_id, lesson_id) DO UPDATE SET status=excluded.status, best_score=excluded.best_score, updated_at=excluded.updated_at`,
		userID, lessonID, newStatus, newScore, now(),
	); err != nil {
		return Streak{}, err
	}
	streak, err := s.touchStreakTx(tx, userID)
	if err != nil {
		return Streak{}, err
	}
	return streak, tx.Commit()
}

// RecordAttempt 记一次答题：答错进错题本（累加计数），答对则移除该题错题记录。
func (s *Store) RecordAttempt(userID, lessonID, questionID string, chosen int, correct bool) (Streak, error) {
	return s.recordAttempt(userID, lessonID, questionID, chosen, correct, "", 0)
}

func (s *Store) recordAttempt(userID, lessonID, questionID string, chosen int, correct bool, submissionID string, quizCount int) (Streak, error) {
	tx, err := s.db.Begin()
	if err != nil {
		return Streak{}, err
	}
	defer tx.Rollback()

	if submissionID != "" {
		result, err := tx.Exec(`INSERT INTO learning_submissions(user_id, submission_id) VALUES (?, ?) ON CONFLICT DO NOTHING`, userID, submissionID)
		if err != nil {
			return Streak{}, err
		}
		count, err := result.RowsAffected()
		if err != nil {
			return Streak{}, err
		}
		if count == 0 {
			return Streak{}, nil
		}
	}

	c := 0
	if correct {
		c = 1
	}
	if _, err := tx.Exec(
		`INSERT INTO quiz_attempts(user_id, lesson_id, question_id, chosen, correct, created_at) VALUES(?,?,?,?,?,?)`,
		userID, lessonID, questionID, chosen, c, now(),
	); err != nil {
		return Streak{}, err
	}
	if correct {
		if _, err := tx.Exec(
			`DELETE FROM wrong_questions WHERE user_id=? AND lesson_id=? AND question_id=?`,
			userID, lessonID, questionID,
		); err != nil {
			return Streak{}, err
		}
	} else {
		if _, err := tx.Exec(
			`INSERT INTO wrong_questions(user_id, lesson_id, question_id, wrong_count, last_chosen, updated_at) VALUES(?,?,?,1,?,?)
			 ON CONFLICT(user_id, lesson_id, question_id) DO UPDATE SET wrong_count=wrong_count+1, last_chosen=excluded.last_chosen, updated_at=excluded.updated_at`,
			userID, lessonID, questionID, chosen, now(),
		); err != nil {
			return Streak{}, err
		}
	}
	if quizCount > 0 {
		var answered, earned int
		if err := tx.QueryRow(`SELECT COUNT(*), COALESCE(SUM(correct), 0) FROM quiz_attempts WHERE id IN (
			SELECT MAX(id) FROM quiz_attempts WHERE user_id = ? AND lesson_id = ? GROUP BY question_id
		)`, userID, lessonID).Scan(&answered, &earned); err != nil {
			return Streak{}, err
		}
		status := "learning"
		if answered >= quizCount {
			status = "done"
		}
		if _, err := tx.Exec(`INSERT INTO progress(user_id, lesson_id, status, best_score, updated_at) VALUES (?, ?, ?, ?, ?)
			ON CONFLICT(user_id, lesson_id) DO UPDATE SET
			status = CASE WHEN progress.status = 'done' THEN 'done' ELSE excluded.status END,
			best_score = MAX(progress.best_score, excluded.best_score), updated_at = excluded.updated_at`,
			userID, lessonID, status, earned*100/quizCount, now()); err != nil {
			return Streak{}, err
		}
	}

	streak, err := s.touchStreakTx(tx, userID)
	if err != nil {
		return Streak{}, err
	}
	return streak, tx.Commit()
}

func (s *Store) ListWrong(userID string) ([]Wrong, error) {
	rows, err := s.db.Query(
		`SELECT lesson_id, question_id, wrong_count, last_chosen, updated_at FROM wrong_questions WHERE user_id = ? ORDER BY updated_at DESC`,
		userID,
	)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var items []Wrong
	for rows.Next() {
		var w Wrong
		if err := rows.Scan(&w.LessonID, &w.QuestionID, &w.WrongCount, &w.LastChosen, &w.UpdatedAt); err != nil {
			return nil, err
		}
		items = append(items, w)
	}
	return items, nil
}

func (s *Store) DismissWrong(userID, lessonID, questionID string) error {
	_, err := s.db.Exec(
		`DELETE FROM wrong_questions WHERE user_id=? AND lesson_id=? AND question_id=?`,
		userID, lessonID, questionID,
	)
	return err
}

// touchStreakTx 连续学习天数：今天已计则不动，昨天计过则 +1，否则重开为 1。
func (s *Store) touchStreakTx(tx *sql.Tx, userID string) (Streak, error) {
	today := time.Now().Format(dateLayout)
	yesterday := time.Now().AddDate(0, 0, -1).Format(dateLayout)

	var st Streak
	err := tx.QueryRow(`SELECT last_date, days FROM streaks WHERE user_id=?`, userID).Scan(&st.LastDate, &st.Days)
	switch {
	case errors.Is(err, sql.ErrNoRows):
		st = Streak{Days: 1}
	case err != nil:
		return Streak{}, err
	case st.LastDate == today:
		// 今天已打卡
	case st.LastDate == yesterday:
		st.Days++
	default:
		st.Days = 1
	}
	st.LastDate = today
	if _, err := tx.Exec(
		`INSERT INTO streaks(user_id, last_date, days) VALUES(?,?,?)
		 ON CONFLICT(user_id) DO UPDATE SET last_date=excluded.last_date, days=excluded.days`,
		userID, st.LastDate, st.Days,
	); err != nil {
		return Streak{}, err
	}
	return st, nil
}

func now() string { return time.Now().UTC().Format(time.RFC3339Nano) }
