const express = require("express");
const {userAuth } = require("../middelwares/auth");
const ConnectionRequestModel = require("../models/connectionRequests");
const User = require("../models/user");

const requestRouter = express.Router();

requestRouter.post("/send/request/:status/:toUserId", userAuth, async (req, res, next) => {
  try {
    const fromUserId = req.user._id;
    const toUserId = req.params.toUserId;
    const status = req.params.status;

    const allowedStatus = ["ignored", "interested"];
    if (!allowedStatus.includes(status)) {
      return res.status(400).json({
        message : `This is invalid status ${status}`
      })
    }

    const isExistConnection = await ConnectionRequestModel.findOne({
      $or: [
        { fromUserId, toUserId },
        { fromUserId: toUserId, toUserId: fromUserId }
      ]
    });
    if (isExistConnection) {
      return res.status(400).json({
        message : "Request is already Exists..."
      })
    }

    const toUser = await User.findById(toUserId);
    if (!toUser) {
      return res.status(404).json({ message: "You are sending request to that user is not in our User database.." });
    }

    const connectionRequestData = new ConnectionRequestModel({
      fromUserId,
      toUserId,
      status
    });

    await connectionRequestData.save();

    res.json({
      message: req.user.firstName + "has" + status + "in" + toUser.firstName,
      connectionRequestData
    })
  } catch (err) {
    res.status(400).send("Error Occured :" + err.message);
  }
})

module.exports = requestRouter;