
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

const createEvent = asyncHandler(async(req,res)=>{
    console.log(req.body);
    const event = await Event.create(req.body);

    if(event){
        return res.status(201).json(event._id);
    }
})

const getEvent = asyncHandler(async(req,res)=>{
    let filter = {}
    if(req.query.start){
        filter.start = {$gte: req.query.start}
    }
    if(req.query.end){
        filter.end = {$lte : req.query.end}
    }
    console.log(filter);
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
export {createEvent,getEvent};