from mpi4py import MPI
import numpy as np

comm = MPI.COMM_WORLD
rank, size = comm.Get_rank(), comm.Get_size()
n, steps = 16, 200                              # 16 個內部點，兩端固定 0 和 100
m = n // size
u = np.zeros(m + 2)                             # 多兩格 ghost cell
left  = rank - 1 if rank > 0 else MPI.PROC_NULL
right = rank + 1 if rank < size - 1 else MPI.PROC_NULL
if rank == size - 1:
    u[-1] = 100.0

for _ in range(steps):
    comm.Sendrecv(u[1:2],   dest=left,  recvbuf=u[-1:], source=right)
    comm.Sendrecv(u[-2:-1], dest=right, recvbuf=u[:1],  source=left)
    u[1:-1] = 0.5 * (u[:-2] + u[2:])            # Jacobi：右邊全是舊值

full = comm.gather(u[1:-1], root=0)
if rank == 0:
    v = np.zeros(n + 2); v[-1] = 100.0
    for _ in range(steps):
        v[1:-1] = 0.5 * (v[:-2] + v[2:])
    print("identical to serial:", np.array_equal(np.concatenate(full), v[1:-1]))
