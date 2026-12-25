// gewu 后端：Go 标准库 HTTP + SQLite，提供知识点检索与学习进度/错题/连续天数 API。
package main

import (
	"context"
	"flag"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"gewu/server/internal/handler"
	"gewu/server/internal/store"
)

func main() {
	addr := flag.String("addr", "127.0.0.1:8080", "监听地址")
	dbPath := flag.String("db", "data/gewu.db", "SQLite 文件路径")
	lessonsPath := flag.String("lessons", "data/lessons.json", "知识点目录")
	flag.Parse()

	if err := os.MkdirAll("data", 0o755); err != nil {
		log.Fatalf("创建数据目录失败: %v", err)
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

	srv := &http.Server{
		Addr:              *addr,
		Handler:           handler.New(st, lessons).Routes(),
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
