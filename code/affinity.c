#define _GNU_SOURCE
#include <sched.h>
#include <omp.h>
#include <stdio.h>

int main(void) {
    #pragma omp parallel
    {
        #pragma omp critical
        printf("Thread %d running on CPU %d\n", omp_get_thread_num(), sched_getcpu());
    }
    return 0;
}
