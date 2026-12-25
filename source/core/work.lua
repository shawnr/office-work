-- The manual job: tune an item until it is clear, then file it under a label.
-- Pure logic: no playdate.* calls in core/. `random(n)` returns 1..n.

import "core/career"

Work = {}
Work.__index = Work

Work.labels = { "PULSE", "DRIFT", "CHORD", "NULL" }
Work.TOLERANCE = 12 -- degrees either side of the target that count as clear
Work.FALLOFF = 90   -- degrees from the target at which an item is all static

function Work.new(random, saved)
    saved = saved or {}
    local self = setmetatable({
        random = random,
        reviews = saved.reviews or 0,
        errors = saved.errors or 0,
    }, Work)
    self:nextItem()
    return self
end

function Work:nextItem()
    self.item = {
        target = self.random(360) - 1,
        label = self.random(#Work.labels),
    }
end

-- Shortest distance in degrees between the dial and the item's target.
function Work:distance(dial)
    local d = math.abs(dial - self.item.target) % 360
    return math.min(d, 360 - d)
end

-- 0 is all static, 1 is perfectly clear.
function Work:clarity(dial)
    local d = self:distance(dial)
    if d <= Work.TOLERANCE then return 1 end
    return math.max(0, 1 - (d - Work.TOLERANCE) / (Work.FALLOFF - Work.TOLERANCE))
end

-- Returns "unclear" (nothing filed), "wrong", "filed" or "promoted".
function Work:submit(dial, label)
    if self:clarity(dial) < 1 then return "unclear" end
    if label ~= self.item.label then
        self.errors = self.errors + 1
        self:nextItem()
        return "wrong"
    end
    local before = Career.rankFor(self.reviews)
    self.reviews = self.reviews + 1
    self:nextItem()
    return Career.rankFor(self.reviews) > before and "promoted" or "filed"
end

function Work:save()
    return { reviews = self.reviews, errors = self.errors }
end
