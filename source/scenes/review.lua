-- Review screen: crank (or up/down) tunes, left/right picks a label, A files.

import "CoreLibs/graphics"
import "core/work"

local pd <const> = playdate
local gfx <const> = pd.graphics

local WAVE_X <const>, WAVE_Y <const>, WAVE_W <const> = 20, 100, 360
local WAVE_STEP <const> = 4
local DPAD_DEGREES <const> = 4

local MESSAGES <const> = {
    unclear = "Item is not clear. Keep tuning.",
    wrong = "Misfiled. This has been noted.",
    filed = "Filed. Thank you.",
    promoted = "Congratulations on your new role.",
}

Review = {}
Review.__index = Review

function Review.new(work)
    return setmetatable({
        work = work,
        dial = 0,
        label = 1,
        frame = 0,
        message = "Tune the item. Choose a label. File it.",
    }, Review)
end

-- Each label has its own wave shape, returned as -1..1.
local function shape(label, x, frame)
    local t = (x + frame) / 20
    if label == 1 then return math.sin(t) > 0.8 and 1 or 0 end
    if label == 2 then return math.sin(t / 3) end
    if label == 3 then return (math.sin(t) + math.sin(t * 1.5)) / 2 end
    return 0
end

function Review:update()
    self.frame = self.frame + 1

    local turn = pd.getCrankChange()
    if pd.buttonIsPressed(pd.kButtonUp) then turn = turn + DPAD_DEGREES end
    if pd.buttonIsPressed(pd.kButtonDown) then turn = turn - DPAD_DEGREES end
    self.dial = (self.dial + turn) % 360

    local count = #Work.labels
    if pd.buttonJustPressed(pd.kButtonRight) then self.label = self.label % count + 1 end
    if pd.buttonJustPressed(pd.kButtonLeft) then self.label = (self.label - 2) % count + 1 end

    if pd.buttonJustPressed(pd.kButtonA) then
        self.message = MESSAGES[self.work:submit(self.dial, self.label)]
    end

    self:draw()
end

function Review:draw()
    local work = self.work
    gfx.clear()

    gfx.drawText(Career.title(Career.rankFor(work.reviews)), 8, 6)
    gfx.drawTextAligned("Filed: " .. work.reviews, 392, 6, kTextAlignment.right)
    gfx.drawLine(0, 28, 400, 28)

    local clarity = work:clarity(self.dial)
    local lastX, lastY
    for x = 0, WAVE_W, WAVE_STEP do
        local signal = shape(work.item.label, x, self.frame) * clarity
        local static = (math.random() * 2 - 1) * (1 - clarity)
        local px, py = WAVE_X + x, WAVE_Y - (signal + static) * 45
        if lastX then gfx.drawLine(lastX, lastY, px, py) end
        lastX, lastY = px, py
    end
    gfx.drawRect(WAVE_X - 4, 44, WAVE_W + 8, 112)

    local cell = 400 / #Work.labels
    for i, name in ipairs(Work.labels) do
        local x = (i - 1) * cell
        gfx.drawTextAligned(name, x + cell / 2, 172, kTextAlignment.center)
        if i == self.label then gfx.drawRoundRect(x + 8, 166, cell - 16, 28, 4) end
    end

    gfx.drawTextAligned(self.message, 200, 210, kTextAlignment.center)
end
