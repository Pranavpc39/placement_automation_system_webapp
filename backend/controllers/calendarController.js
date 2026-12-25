
import asyncHandler from "express-async-handler";
import Event from '../models/eventModel.js'
import moment from 'moment';

// router.post(
//     "/create-event",
//     async (req,res)=>{
//         const event = Event(req.body);
//         await event.save();
//         res.sendStatus(201);
//     }
// )

// An event is a title and a start and end, saved as text the calendar reads:
// "YYYY-MM-DD" for all-day events (end is the day after the last day), or a
// date and time for timed events
const eventFields = (body, res) => {
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const start = typeof body.start === "string" ? body.start.trim() : "";
    const end = typeof body.end === "string" ? body.end.trim() : "";
    if (!title || !start || !end) {
        res.status(400);
        throw new Error("An event needs a title, a start and an end");
    }
    if (Number.isNaN(Date.parse(start)) || Number.isNaN(Date.parse(end)) || Date.parse(end) < Date.parse(start)) {
        res.status(400);
        throw new Error("The event must end after it starts");
    }
    return { title, start, end };
};

const createEvent = asyncHandler(async(req,res)=>{
    const event = await Event.create(eventFields(req.body, res));
    return res.status(201).json(event._id);
})

const updateEvent = asyncHandler(async (req, res) => {
    const event = await Event.findByIdAndUpdate(req.params.id, eventFields(req.body, res), { new: true });
    if (!event) {
        res.status(404);
        throw new Error("Event not found");
    }
    return res.status(200).json(event);
});

const deleteEvent = asyncHandler(async (req, res) => {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) {
        res.status(404);
        throw new Error("Event not found");
    }
    return res.sendStatus(204);
});

const getEvent = asyncHandler(async(req,res)=>{
    let filter = {}
    if(req.query.start){
        filter.start = {$gte: req.query.start}
    }
    if(req.query.end){
        filter.end = {$lte : req.query.end}
    }
    const event = await Event.find(filter)

    if(event){
        return res.status(200).json(event);
    }
    else{
        res.status(400);
        throw new Error("Event not found with given id");
    }

})

// router.get("/get-events",
//     async(req,res)=>{
//         const events = await Event.find({
//             start: {$gte: moment(req.query.start).toDate()},
//             end: {$lte : moment(req.query.end).toDate()},
//         });

//         res.send(events)
//     }
// );

// module.exports = router;
export { createEvent, getEvent, updateEvent, deleteEvent };