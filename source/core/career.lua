-- The promotion ladder. Pure logic: no playdate.* calls in core/.
-- Titles come from the design doc, except the first, which it leaves unnamed.
-- The `reviews` thresholds are placeholders until the economy is tuned.

Career = {}

Career.ranks = {
    { title = "Trainee",      reviews = 0 },
    { title = "Manager",      reviews = 10 },
    { title = "Sr. Manager",  reviews = 50 },
    { title = "Director",     reviews = 200 },
    { title = "Sr. Director", reviews = 1000 },
    { title = "VP",           reviews = 5000 },
    { title = "SVP",          reviews = 25000 },
    { title = "CTO",          reviews = 100000 },
}

function Career.rankFor(reviews)
    local rank = 1
    for i, entry in ipairs(Career.ranks) do
        if reviews >= entry.reviews then rank = i end
    end
    return rank
end

function Career.title(rank)
    return Career.ranks[rank].title
end

-- Reviews left until the next promotion, or nil at the top.
function Career.remaining(reviews)
    local nextRank = Career.ranks[Career.rankFor(reviews) + 1]
    return nextRank and nextRank.reviews - reviews
end
