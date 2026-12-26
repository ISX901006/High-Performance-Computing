from mpi4py import MPI
from numba import njit

@njit
def part(rank, size, n):
    dx = 1.0 / n
    s = 0.0
    for i in range(rank, n, size):
        x = (i + 0.5) * dx
        s += 4.0 / (1.0 + x * x)
    return s * dx

comm = MPI.COMM_WORLD
rank, size = comm.Get_rank(), comm.Get_size()
n = comm.bcast(400_000_000 if rank == 0 else None, root=0)
part(0, 1, 10)                                  # 先編譯
comm.Barrier()
t0 = MPI.Wtime()
pi = comm.reduce(part(rank, size, n), op=MPI.SUM, root=0)
if rank == 0:
    print(f"p={size}  pi={pi:.12f}  T={MPI.Wtime() - t0:.3f} s")
