from numba.openmp import njit, openmp_context as openmp

@njit
def fib_seq(n):
    return n if n < 2 else fib_seq(n - 1) + fib_seq(n - 2)

@njit
def fib(n):
    if n < 20:                       # 太小就不再產生 task
        return fib_seq(n)
    x = 0
    y = 0
    with openmp("task shared(x)"):
        x = fib(n - 1)
    with openmp("task shared(y)"):
        y = fib(n - 2)
    with openmp("taskwait"):
        pass
    return x + y

@njit
def run(n):
    r = 0
    with openmp("parallel num_threads(4)"):
        with openmp("single"):
            r = fib(n)
    return r

print(run(30), fib_seq(30))
