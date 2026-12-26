#include <stdio.h>

int main(void) {
    int n = 14, p = 4;
    int q = n / p, r = n % p;                    /* 講義的 s = n/p 會漏掉餘數 */
    for (int k = 0; k < p; k++) {
        int low  = k * q + (k < r ? k : r);
        int high = low + q + (k < r ? 1 : 0);    /* 不含 high */
        printf("P%d: [%d, %d)  %d elements\n", k, low, high, high - low);
    }
    return 0;
}
