from mpi4py import MPI
import numpy as np

comm = MPI.COMM_WORLD
rank, size = comm.Get_rank(), comm.Get_size()
out = np.full(1_000_000, rank, dtype=np.int32)
buf = np.empty_like(out)
comm.Sendrecv(out, dest=(rank + 1) % size, recvbuf=buf, source=(rank - 1) % size)
print(f"Process {rank} received {buf[0]} from process {(rank - 1) % size}")
