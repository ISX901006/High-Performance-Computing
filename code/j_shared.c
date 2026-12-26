#include <stdio.h>
#define MAX 100000
int A[MAX];

int main(void) {
    int i, j, wrong = 0;
    #pragma omp parallel for num_threads(4)      /* j 是 shared：data race */
    for (i = 0; i < MAX; i++) { j = 5 + 2 * (i + 1); A[i] = j; }
    for (i = 0; i < MAX; i++) if (A[i] != 5 + 2 * (i + 1)) wrong++;
    printf("shared j : %d wrong\n", wrong);

    wrong = 0;
    #pragma omp parallel for num_threads(4) private(j)
    for (i = 0; i < MAX; i++) { j = 5 + 2 * (i + 1); A[i] = j; }
    for (i = 0; i < MAX; i++) if (A[i] != 5 + 2 * (i + 1)) wrong++;
    printf("private j: %d wrong\n", wrong);
    return 0;
}
