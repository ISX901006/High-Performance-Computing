#include <stdio.h>
#define N 100000

int main(void) {
    int sum = 0;
    #pragma omp parallel for num_threads(4) reduction(+:sum)
    for (int i = 0; i < N; i++) {
        sum += i % 10;
    }
    printf("Sum = %d\n", sum);
    return 0;
}
