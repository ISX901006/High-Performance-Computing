from numba.openmp import njit, openmp_context as openmp
import numpy as np

@njit
def calc(i, j):
    return 1.0 / (i + j + 1)

@njit
def block(a):
    n = a.shape[0]
    with openmp("parallel for private(j) schedule(static)"):
        for i in range(n):
            for j in range(i + 1):
                a[i, j] = calc(i, j)

@njit
def cyclic(a):
    n = a.shape[0]
    with openmp("parallel for private(j) schedule(static, 1)"):
        for i in range(n):
            for j in range(i + 1):
                a[i, j] = calc(i, j)

n = 500
ref = np.array([[1.0 / (i + j + 1) if j <= i else 0.0 for j in range(n)] for i in range(n)])
for f in (block, cyclic):
    a = np.zeros((n, n)); f(a)
    print(f.__name__, np.array_equal(a, ref))
