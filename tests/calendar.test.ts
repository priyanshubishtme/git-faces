import test from "node:test"
import assert from "node:assert/strict"
import {parseCalendar} from "../src/lib/calendar.ts"
import {computeContributionStats} from "../src/lib/profile-metrics.ts"

const dates=Array.from({length:365},(_,i)=>new Date(Date.UTC(2025,0,1+i)).toISOString().slice(0,10))
const cells=dates.map((date,i)=>`<td data-date="${date}" id="cell-${i}"></td>`).join("")
const counts=dates.map((_,i)=>`<tool-tip for="cell-${i}">${i===362?"1,010 contributions":i===363?"1 contribution":"No contributions"} on this date</tool-tip>`).reverse()

test("Public calendar matches cells by identifier, sorts dates and totals actual tooltips",()=>{
const days=parseCalendar(cells+counts.join(""))
assert.equal(days.length,365)
const c=computeContributionStats(days)
assert.equal(c.total,1011)
assert.equal(c.activeDays,2)
assert.equal(c.bestStreak,2)
assert.equal(c.currentStreak,2)
})
test("Missing, truncated and blocked calendars cannot turn into synthetic activity",()=>{
for(const s of ["",cells,cells+counts.slice(1).join(""),"<html>Rate limited</html>"])assert.throws(()=>parseCalendar(s))
})
