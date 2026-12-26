#include <stdio.h>
#include <omp.h>
#define N 1000000

int main(void) {
    for (int run = 1; run <= 5; run++) {
        volatile int sum = 0;                    /* volatile 讓每次加法都讀寫記憶體 */
        #pragma omp parallel for num_threads(4)
        for (int i = 0; i < N; i++)
            sum = sum + 1;                       /* 讀、加、寫，三步可能被插隊 */
        printf("run %d: sum = %d (expected %d)\n", run, sum, N);
    }
    return 0;
}
