// gewu 后端：Go 标准库 HTTP + SQLite，提供知识点检索、学习数据与访问统计 API。
package main

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"flag"
	"log"
	"net/http"
	"os"
	"os/signal"
	"path/filepath"
	"strings"
	"syscall"
	"time"

	"gewu/server/internal/analytics"
	"gewu/server/internal/handler"
	"gewu/server/internal/store"
)

func main() {
	addr := flag.String("addr", envOr("GEWU_ADDR", "127.0.0.1:8080"), "监听地址")
	dbPath := flag.String("db", envOr("GEWU_DB", "data/gewu.db"), "SQLite 文件路径")
	lessonsPath := flag.String("lessons", envOr("GEWU_LESSONS", "data/lessons.json"), "知识点目录")
	origins := flag.String("cors", envOr("GEWU_CORS_ORIGINS",
		"http://127.0.0.1:5174,http://localhost:5174,https://gewu.xiaolu1128.cloud"), "CORS 显式来源白名单（逗号分隔）")
	adminToken := flag.String("admin-token", os.Getenv("GEWU_ADMIN_TOKEN"), "统计看板管理口令")
	flag.Parse()

	if *adminToken == "" {
		*adminToken = randomToken()
		log.Printf("未设置 GEWU_ADMIN_TOKEN，本次随机管理口令: %s", *adminToken)
	}

	if dir := filepath.Dir(*dbPath); dir != "" && dir != "." {
		if err := os.MkdirAll(dir, 0o755); err != nil {
			log.Fatalf("创建数据目录失败: %v", err)
		}
	}
	st, err := store.Open(*dbPath)
	if err != nil {
		log.Fatalf("打开数据库失败: %v", err)
	}
	defer st.Close()

	lessons, err := handler.LoadLessons(*lessonsPath)
	if err != nil {
		log.Fatalf("%v", err)
	}
	log.Printf("已加载知识点目录 %d 条", len(lessons))

	an, err := analytics.New(st.DB(), envOr("GEWU_IP_SALT", randomToken()))
	if err != nil {
		log.Fatalf("初始化访问统计失败: %v", err)
	}

	// 每日清理 90 天前的访问明细并截断 WAL，启动时先执行一次
	go func() {
		prune := func() {
			ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
			defer cancel()
			n, err := an.Prune(ctx, 90)
			if err != nil {
				log.Printf("清理访问日志失败: %v", err)
				return
			}
			if n > 0 {
				log.Printf("已清理 %d 条过期访问日志", n)
			}
		}
		prune()
		ticker := time.NewTicker(24 * time.Hour)
		defer ticker.Stop()
		for range ticker.C {
			prune()
		}
	}()

	mux := handler.New(st, lessons).Routes()
	analytics.NewHandler(an, *adminToken).Register(mux)

	srv := &http.Server{
		Addr:              *addr,
		Handler:           handler.CORS(mux, strings.Split(*origins, ",")...),
		ReadHeaderTimeout: 5 * time.Second,
	}

	go func() {
		log.Printf("gewu server listening on http://%s", *addr)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("服务异常退出: %v", err)
		}
	}()

	stop := make(chan os.Signal, 1)
	signal.Notify(stop, syscall.SIGINT, syscall.SIGTERM)
	<-stop
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	_ = srv.Shutdown(ctx)
	log.Println("已优雅退出")
}

func envOr(key, fallback string) string {
	if v := strings.TrimSpace(os.Getenv(key)); v != "" {
		return v
	}
	return fallback
}

func randomToken() string {
	b := make([]byte, 16)
	if _, err := rand.Read(b); err != nil {
		return hex.EncodeToString([]byte(time.Now().Format(time.RFC3339Nano)))
	}
	return hex.EncodeToString(b)
}
