from mpi4py import MPI
import numpy as np

comm = MPI.COMM_WORLD
rank, size, n = comm.Get_rank(), comm.Get_size(), 10_000_000
mine = n // size + (rank < n % size)
rng = np.random.default_rng([12345, rank])          # 每個 rank 一條獨立的亂數串流
xy = rng.random((mine, 2))
hit = int(((xy ** 2).sum(axis=1) <= 1.0).sum())
total = comm.reduce(hit, op=MPI.SUM, root=0)
if rank == 0:
    print(f"n={n}  pi ~ {4 * total / n:.6f}")
