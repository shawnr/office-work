import "CoreLibs/graphics"
import "core/work"
import "scenes/review"

local pd <const> = playdate

math.randomseed(pd.getSecondsSinceEpoch())

local work = Work.new(math.random, pd.datastore.read())
local scene = Review.new(work)

function pd.update()
    scene:update()
end

local function save()
    pd.datastore.write(work:save())
end

pd.gameWillTerminate = save
pd.deviceWillSleep = save
pd.deviceWillLock = save
