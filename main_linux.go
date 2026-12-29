package main

import (
	"fmt"
	"os"
)

func main() {
	loopbackTest = true
	u, e := start(os.Getenv("KS_TEST_DATA"))
	if e != nil {
		panic(e)
	}
	fmt.Println(u)
	select {}
}
