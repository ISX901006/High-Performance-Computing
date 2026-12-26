from mpi4py import MPI
import numpy as np

comm = MPI.COMM_WORLD
rank, size, n = comm.Get_rank(), comm.Get_size(), 8
i, j = np.indices((n, n), dtype=float)
A = i + j if rank == 0 else None
B = i * j if rank == 0 else np.empty((n, n))
C = np.empty((n, n)) if rank == 0 else None

a = np.empty((n // size, n))
comm.Scatter(A, a, root=0)                   # 1. A 的列分給大家
comm.Bcast(B, root=0)                        # 2. 每人一份完整的 B
c = a @ B                                    # 3. 各算各的
comm.Gather(c, C, root=0)                    # 4. 收回來
if rank == 0:
    print("correct:", np.array_equal(C, A @ B))
