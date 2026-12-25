-- Runs under desktop Lua 5.4, with no Playdate SDK: `make test`.
-- Core logic is tested directly. main.lua and the scenes are run against a
-- small stand-in for the SDK, which catches Lua errors but not SDK misuse.

local imported = {}
function import(path)
    if path:find("^CoreLibs/") or imported[path] then return end
    imported[path] = true
    dofile("source/" .. path .. ".lua")
end

local passed = 0
local function check(name, actual, expected)
    if actual ~= expected then
        error(("%s: expected %s, got %s"):format(name, tostring(expected), tostring(actual)), 2)
    end
    passed = passed + 1
end

import "core/work"

-- Career
check("starts at the bottom", Career.title(Career.rankFor(0)), "Trainee")
check("just below a promotion", Career.rankFor(9), 1)
check("promoted on the threshold", Career.rankFor(10), 2)
check("tops out at CTO", Career.title(Career.rankFor(10000000)), "CTO")
check("remaining", Career.remaining(9), 1)
check("nothing left at the top", Career.remaining(100000), nil)

-- Work: this fixed "random" gives every item target 9 and label 2.
local function fixed(n) return n == 360 and 10 or 2 end
local w = Work.new(fixed)
check("distance wraps past zero", w:distance(359), 10)
check("clear inside tolerance", w:clarity(359), 1)
check("static when far away", w:clarity(189), 0)
check("cannot file static", w:submit(189, 2), "unclear")
check("wrong label", w:submit(9, 1), "wrong")
check("wrong label earns nothing", w.reviews, 0)
check("wrong label is counted", w.errors, 1)
for _ = 1, 9 do check("filed", w:submit(9, 2), "filed") end
check("tenth review promotes", w:submit(9, 2), "promoted")
check("save round trip", Work.new(fixed, w:save()).reviews, 10)

-- Smoke test: boot the game and press things.
local pressed, saved = {}, nil
local noop = function() end
kTextAlignment = { left = 0, right = 1, center = 2 }
playdate = {
    kButtonA = "a", kButtonUp = "u", kButtonDown = "d", kButtonLeft = "l", kButtonRight = "r",
    graphics = setmetatable({}, { __index = function() return noop end }),
    datastore = { read = function() return saved end, write = function(t) saved = t end },
    getSecondsSinceEpoch = function() return 1, 0 end,
    getCrankChange = function() return 7, 7 end,
    buttonIsPressed = function(b) return pressed[b] or false end,
    buttonJustPressed = function(b) return pressed[b] or false end,
}
dofile("source/main.lua")
local buttons = { "a", "u", "d", "l", "r" }
for frame = 1, 2000 do
    pressed = { [buttons[frame % #buttons + 1]] = true }
    playdate.update()
end
playdate.gameWillTerminate()
check("work was filed and saved", saved.reviews > 0, true)

print(passed .. " checks passed")
