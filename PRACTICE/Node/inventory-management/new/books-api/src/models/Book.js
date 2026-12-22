import mongoose from "mongoose";

const bookSchema = mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Title is required"],
            trim: true,
            maxLength: 200,
        },
        author: {
            type: String,
            required: [true, "Author name is required"],
            trim: true,
            maxLength: 150
        },
        publishedYear: {
            type: Number,
            required: [true, "The published year is required"],
            min: 0,
            max: 200
        },
        status: {
            type: String,
            enum: ["unread", "reading", "completed"],
            default: "unread",
        },
    },

    {
        timeStamps: true,
    }
)

export const Book = mongoose.model("Book", bookSchema);