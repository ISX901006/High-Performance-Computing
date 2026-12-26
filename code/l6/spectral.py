import numpy as np

def fiedler(n, edges):
    A = np.zeros((n, n))
    for i, j in edges:
        A[i, j] = A[j, i] = 1
    L = np.diag(A.sum(axis=1)) - A          # L = D - A
    w, V = np.linalg.eigh(L)                # 特徵值由小到大
    v = V[:, 1]
    return w, v if v[0] <= 0 else -v        # 固定正負號，方便比較

def cut(edges, side):
    return sum(side[i] != side[j] for i, j in edges)

edges = [(0,1), (0,2), (1,2), (2,3), (3,4), (3,5), (4,5)]
w, v = fiedler(6, edges)
side = v >= 0
print("eigenvalues:", np.round(w, 4))
print("Fiedler    :", np.round(v, 3))
print("side       :", side.astype(int), " cut =", cut(edges, side))

ring = [(0,1), (1,2), (2,3), (4,5), (5,6), (6,7), (0,4), (3,7)]
w, _ = fiedler(8, ring)
print("ring       :", np.round(w, 4))
