from mpi4py import MPI
import numpy as np

comm = MPI.COMM_WORLD
rank, size, n = comm.Get_rank(), comm.Get_size(), 10
cnt = [n // size + (k < n % size) for k in range(size)]
off = [sum(cnt[:k]) for k in range(size)]

A = np.arange(1, n + 1, dtype=float) if rank == 0 else None
B = A * 10 if rank == 0 else None
C = np.empty(n) if rank == 0 else None
a, b = np.empty(cnt[rank]), np.empty(cnt[rank])
comm.Scatterv([A, cnt, off, MPI.DOUBLE], a, root=0)
comm.Scatterv([B, cnt, off, MPI.DOUBLE], b, root=0)
comm.Gatherv(a + b, [C, cnt, off, MPI.DOUBLE], root=0)
if rank == 0:
    print(C)
