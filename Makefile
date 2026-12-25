# Override either on the command line, e.g. make run PLAYDATE_SDK_PATH=/path/to/sdk
PLAYDATE_SDK_PATH ?= $(HOME)/Developer/PlaydateSDK
LUA ?= $(shell command -v lua5.4 || command -v lua)

.PHONY: build run test clean

build:
	"$(PLAYDATE_SDK_PATH)/bin/pdc" source OfficeWork.pdx

run: build
	open -a "$(PLAYDATE_SDK_PATH)/bin/Playdate Simulator.app" OfficeWork.pdx

test:
	$(LUA) tests/run.lua

clean:
	rm -rf OfficeWork.pdx
