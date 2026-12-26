package store

import (
	"database/sql"
	"errors"
	"time"
)

var ErrUsernameTaken = errors.New("username unavailable")

func (s *Store) CreateAccount(userID, username string, salt, hash []byte) error {
	tx, err := s.db.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()
	if _, err := tx.Exec("INSERT INTO users(id, created_at) VALUES (?, ?)", userID, now()); err != nil {
		return err
	}
	result, err := tx.Exec("INSERT INTO accounts(user_id, username, salt, password_hash) VALUES (?, ?, ?, ?) ON CONFLICT(username) DO NOTHING", userID, username, salt, hash)
	if err != nil {
		return err
	}
	count, err := result.RowsAffected()
	if err != nil {
		return err
	}
	if count == 0 {
		return ErrUsernameTaken
	}
	return tx.Commit()
}

func (s *Store) AccountCredentials(username string) (userID string, salt, hash []byte, err error) {
	err = s.db.QueryRow("SELECT user_id, salt, password_hash FROM accounts WHERE username = ?", username).Scan(&userID, &salt, &hash)
	return
}

func (s *Store) CreateSession(userID string, tokenHash []byte, expiresAt int64) error {
	tx, err := s.db.Begin()
	if err != nil {
		return err
	}
	defer tx.Rollback()
	if _, err := tx.Exec("DELETE FROM account_sessions WHERE expires_at <= ?", time.Now().Unix()); err != nil {
		return err
	}
	if _, err := tx.Exec("INSERT INTO account_sessions(token_hash, user_id, expires_at) VALUES (?, ?, ?)", tokenHash, userID, expiresAt); err != nil {
		return err
	}
	return tx.Commit()
}

func (s *Store) SessionAccount(tokenHash []byte) (userID, username string, err error) {
	err = s.db.QueryRow(`SELECT accounts.user_id, accounts.username FROM account_sessions
		JOIN accounts ON accounts.user_id = account_sessions.user_id
		WHERE token_hash = ? AND expires_at > ?`, tokenHash, time.Now().Unix()).Scan(&userID, &username)
	return
}

func (s *Store) DeleteSession(tokenHash []byte) error {
	_, err := s.db.Exec("DELETE FROM account_sessions WHERE token_hash = ?", tokenHash)
	return err
}

type Answer struct {
	Chosen  int  `json:"chosen"`
	Correct bool `json:"correct"`
	Wrong   bool `json:"wrong"`
}

type LearningRecord struct {
	VisitedAt int64             `json:"visitedAt"`
	Answers   map[string]Answer `json:"answers"`
}

// LearningRecords returns the latest server-graded answer and current wrong-book status.
func (s *Store) LearningRecords(userID string) (map[string]LearningRecord, error) {
	rows, err := s.db.Query(`WITH latest AS (
		SELECT MAX(id) AS id FROM quiz_attempts WHERE user_id = ? GROUP BY lesson_id, question_id
	)
	SELECT lesson_id, updated_at, '', 0, 0, 0 FROM progress WHERE user_id = ?
	UNION ALL
	SELECT a.lesson_id, a.created_at, a.question_id, a.chosen, a.correct, w.question_id IS NOT NULL
	FROM latest JOIN quiz_attempts a ON a.id = latest.id
	LEFT JOIN wrong_questions w ON w.user_id = a.user_id AND w.lesson_id = a.lesson_id AND w.question_id = a.question_id`, userID, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	records := make(map[string]LearningRecord)
	for rows.Next() {
		var lessonID, questionID, timestamp string
		var answer Answer
		if err := rows.Scan(&lessonID, &timestamp, &questionID, &answer.Chosen, &answer.Correct, &answer.Wrong); err != nil {
			return nil, err
		}
		record := records[lessonID]
		visited, err := time.Parse(time.RFC3339, timestamp)
		if err != nil {
			return nil, err
		}
		record.VisitedAt = max(record.VisitedAt, visited.UnixMilli())
		if record.Answers == nil {
			record.Answers = make(map[string]Answer)
		}
		if questionID != "" {
			record.Answers[questionID] = answer
		}
		records[lessonID] = record
	}
	return records, rows.Err()
}

func (s *Store) RecordLearningAttempt(userID, lessonID, questionID, submissionID string, chosen int, correct bool, quizCount int) (Streak, error) {
	return s.recordAttempt(userID, lessonID, questionID, chosen, correct, submissionID, quizCount)
}

func IsMissingAccount(err error) bool { return errors.Is(err, sql.ErrNoRows) }
