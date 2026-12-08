const mongoose = require("mongoose");

const connectionRequestSchema = new mongoose.Schema({
  fromUserId: {
    type: mongoose.Schema.Types.ObjectId,
    required : true
  },
  toUserId: {
    type: mongoose.Schema.Types.ObjectId,
    required : true
  },
  status: {
    type: String,
    required : true,
    enum: {
      values: ["ignored", "accepted", "interested", "rejected"],
      message: `{value} is not valid status..`
    }
  }
}, { timestamps: true });

connectionRequestSchema.index({fromUserId : 1, toUserId : 1})

connectionRequestSchema.pre("save", function (next) {
  const connectionRequest = this;
  if (connectionRequest.fromUserId.equals(connectionRequest.toUserId)) {
    throw new Error("You can not send request to yourself..");
  }
  next();
})

const ConnectionRequestModel = new mongoose.model("ConnectionRequestModel",
  connectionRequestSchema
);

module.exports = ConnectionRequestModel;

