import mongoose from "mongoose";

const EventSchema = mongoose.Schema({
    start:String,
    end:String,
    title:String
})

const Event = mongoose.model("Event",EventSchema);

export default Event;