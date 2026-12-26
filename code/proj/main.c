#include <stdio.h>
#include "utils.h"
#define N 100000000

int main(void) {
    printf("pi = %.10f\n", estimate_pi(N));
    return 0;
}
