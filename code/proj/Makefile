# 編譯器與選項
CC      = gcc
CFLAGS  = -Wall -O2 -fopenmp
# 原始檔，以及把 .c 換成 .o 的清單
SOURCES = main.c utils.c
OBJECTS = $(SOURCES:.c=.o)
TARGET  = pi

.PHONY: all clean
# 第一個 target 是預設目標
all: $(TARGET)

# 連結：$@ 是 target，$^ 是全部 prerequisites
$(TARGET): $(OBJECTS)
	$(CC) $(CFLAGS) -o $@ $^

# 編譯：$< 是第一個 prerequisite，也就是那個 .c
%.o: %.c utils.h
	$(CC) $(CFLAGS) -c $< -o $@

clean:
	rm -f $(TARGET) $(OBJECTS)
