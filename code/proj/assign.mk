NAME    = old
LAZY    = hello $(NAME)
NOW    := hello $(NAME)
NAME    = new
LEVEL  ?= O2
FLAGS   = -Wall
FLAGS  += -$(LEVEL)
show:
	@echo "LAZY  = $(LAZY)"
	@echo "NOW   = $(NOW)"
	@echo "FLAGS = $(FLAGS)"
