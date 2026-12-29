package main

import (
	"fmt"
	"os"
)

func main() {
	loopbackTest = true
	u, stop, e := start(os.Getenv("KS_TEST_DATA"))
	if e != nil {
		panic(e)
	}
	defer stop()
	fmt.Println(u)
	select {}
}
