import { Message, User, LinkStat } from '../models/index.js';
import { queueNewMessage } from '../queues/messageQueue.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import hashIp from '../utils/hashIp.js';

export const sendMessage = asyncHandler(async (req, res) => {
  const { username } = req.params;
  const { content, mood, honeypot } = req.validatedBody;

  if (honeypot) {
    return res.status(201).json(new ApiResponse(201, null, 'Message sent'));
  }

  const recipient = await User.findByUsername(username);

  if (!recipient) {
    throw ApiError.notFound('User not found');
  }

  if (!recipient.isActive) {
    throw ApiError.badRequest('This user is not accepting messages');
  }

  if (!recipient.isVerified) {
    throw ApiError.badRequest('This user has not verified their account');
  }

  const message = await Message.create({
    recipient: recipient._id,
    content,
    mood: mood || 'default',
    senderIpHash: hashIp(req.ip),
  });

  await LinkStat.incrementSend(recipient._id);
  await queueNewMessage(message._id.toString(), recipient._id.toString());

  res.status(201).json(new ApiResponse(201, null, 'Message sent successfully'));
});

export const getInbox = asyncHandler(async (req, res) => {
  const { cursor, limit = 20 } = req.query;
  const result = await Message.getInbox(req.user._id, cursor, parseInt(limit));
  res.json(new ApiResponse(200, result));
});

export const markAsRead = asyncHandler(async (req, res) => {
  const message = await Message.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user._id, isDeleted: false },
    { isRead: true },
    { new: true }
  );

  if (!message) {
    throw ApiError.notFound('Message not found');
  }

  res.json(new ApiResponse(200, { message }, 'Message marked as read'));
});

export const replyToMessage = asyncHandler(async (req, res) => {
  const { publicReply } = req.validatedBody;

  const message = await Message.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user._id, isDeleted: false },
    { publicReply, isRead: true },
    { new: true }
  );

  if (!message) {
    throw ApiError.notFound('Message not found');
  }

  res.json(new ApiResponse(200, { message }, 'Reply added'));
});

export const reactToMessage = asyncHandler(async (req, res) => {
  const { reactionEmoji } = req.validatedBody;

  const message = await Message.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user._id, isDeleted: false },
    { reactionEmoji, isRead: true },
    { new: true }
  );

  if (!message) {
    throw ApiError.notFound('Message not found');
  }

  res.json(new ApiResponse(200, { message }, 'Reaction added'));
});

export const pinMessage = asyncHandler(async (req, res) => {
  const message = await Message.findOne({
    _id: req.params.id,
    recipient: req.user._id,
    isDeleted: false,
  });

  if (!message) {
    throw ApiError.notFound('Message not found');
  }

  const user = await User.findById(req.user._id);

  if (message.isPinned) {
    message.isPinned = false;
    await message.save();

    await User.findByIdAndUpdate(req.user._id, {
      $pull: { pinnedMessages: message._id },
    });

    return res.json(new ApiResponse(200, { message }, 'Message unpinned'));
  }

  if (user.pinnedMessages.length >= 3) {
    throw ApiError.badRequest('You can only pin up to 3 messages');
  }

  message.isPinned = true;
  await message.save();

  await User.findByIdAndUpdate(req.user._id, {
    $addToSet: { pinnedMessages: message._id },
  });

  res.json(new ApiResponse(200, { message }, 'Message pinned'));
});

export const deleteMessage = asyncHandler(async (req, res) => {
  const message = await Message.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user._id },
    { isDeleted: true, isPinned: false },
    { new: true }
  );

  if (!message) {
    throw ApiError.notFound('Message not found');
  }

  await User.findByIdAndUpdate(req.user._id, {
    $pull: { pinnedMessages: message._id },
  });

  res.json(new ApiResponse(200, null, 'Message deleted'));
});

export const reportMessage = asyncHandler(async (req, res) => {
  const { reportReason } = req.validatedBody;

  const message = await Message.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user._id, isDeleted: false },
    { isReported: true, reportReason },
    { new: true }
  );

  if (!message) {
    throw ApiError.notFound('Message not found');
  }

  res.json(new ApiResponse(200, null, 'Message reported'));
});