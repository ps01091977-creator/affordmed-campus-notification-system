import mongoose, { Schema, Document } from 'mongoose';

export interface INotificationState extends Document {
  notificationId: string;
  isRead: boolean;
}

const NotificationStateSchema: Schema = new Schema({
  notificationId: { type: String, required: true, unique: true },
  isRead: { type: Boolean, default: false }
});

export default mongoose.model<INotificationState>('NotificationState', NotificationStateSchema);
