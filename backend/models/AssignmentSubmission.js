const mongoose = require("mongoose");

const assignmentSubmissionSchema = new mongoose.Schema({
    assignment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Assignment",
        required: true
    },
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    answer: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ["Submitted", "Reviewed"],
        default: "Submitted"
    },
    grade: {
        type: Number,
        default: null,
        min: 0,
        max: 100
    },
    feedback: {
        type: String,
        default: ""
    }
}, { timestamps: true });

module.exports = mongoose.model(
    "AssignmentSubmission",
    assignmentSubmissionSchema
);