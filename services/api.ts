import { UserProfile, UserRole, Job, Language, LocalizedString, Conversation, Message } from '../types';

// --- MOCK DATABASE ---

const createLocalizedString = (en: string, hi: string, bn: string): LocalizedString => ({ en, hi, bn });

let mockUsers: UserProfile[] = [
  // Workers
  { id: 'w1', name: 'Ramesh Kumar', role: UserRole.WORKER, phone: '9876543210', location: '110001', skills: ['cook', 'cleaner'], languages: ['hi', 'en'], rating: 4.5, isVerified: true, isAvailableNow: true, distance: 2.1 },
  { id: 'w2', name: 'Sita Devi', role: UserRole.WORKER, phone: '9876543211', location: '110001', skills: ['driver'], languages: ['hi'], rating: 4.8, isVerified: true, isAvailableNow: false, distance: 3.5 },
  { id: 'w3', name: 'Babul Das', role: UserRole.WORKER, phone: '9876543212', location: '110002', skills: ['electrician', 'plumber'], languages: ['bn'], rating: 4.2, isVerified: false, isAvailableNow: true, distance: 5.8 },
  { id: 'w4', name: 'John Smith', role: UserRole.WORKER, phone: '9876543213', location: '110001', skills: ['carpenter'], languages: ['en'], rating: 3.9, isVerified: true, isAvailableNow: true, distance: 1.5 },
  { id: 'w5', name: 'Priya Sharma', role: UserRole.WORKER, phone: '1234567890', location: '110001', skills: ['cook', 'security'], languages: ['hi'], rating: 4.9, isVerified: true, isAvailableNow: false, description: "Experienced cook specializing in North Indian cuisine.", distance: 4.2 },

  // Employers
  { id: 'e1', name: 'Mr. Sharma', role: UserRole.EMPLOYER, phone: '8765432109', location: '110001', isVerified: true },
  { id: 'e2', name: 'Mrs. Gupta', role: UserRole.EMPLOYER, phone: '8765432108', location: '110002', isVerified: false },
  { id: 'e3', name: 'KaamPao Office', role: UserRole.EMPLOYER, phone: '5555555555', location: '110001', isVerified: true },
];

let mockJobs: Job[] = [
  { id: 'j1', employerId: 'e1', employerName: 'Mr. Sharma', employerPhone: '8765432109', employerIsVerified: true, title: createLocalizedString('Need a cook', 'रसोइया चाहिए', 'বাবুর্চি প্রয়োজন'), description: createLocalizedString('Looking for a cook for a small family. Should know North Indian and basic Chinese dishes.', 'छोटे परिवार के लिए रसोइया चाहिए। उत्तर भारतीय और बेसिक चाइनीज व्यंजन बनाने का ज्ञान होना चाहिए।', 'ছোট পরিবারের জন্য বাবুর্চি প্রয়োজন। উত্তর ভারতীয় এবং বেসিক চাইনিজ রান্না জানতে হবে।'), skills: ['cook'], pay: 8000, payFrequency: 'month', location: '110001', distance: 2.5, postedAt: Date.now() - 86400000 },
  { id: 'j2-completed', employerId: 'e3', employerName: 'Mrs. Chatterjee', employerPhone: '5555555555', employerIsVerified: true, title: createLocalizedString('Full-time Cook', 'फुल-टाइम कुक', 'ফুল-টাইম কুক'), description: createLocalizedString('Need a cook for a family of 4.', '4 लोगों के परिवार के लिए कुक चाहिए।', '4 জনের পরিবারের জন্য একজন রান্না জানা লোক চাই।'), skills: ['cook'], pay: 12000, payFrequency: 'month', location: '110001', distance: 1.2, postedAt: Date.now() - 86400000 * 6 },
  { id: 'j2', employerId: 'e2', employerName: 'Mrs. Gupta', employerPhone: '8765432108', employerIsVerified: false, title: createLocalizedString('Driver for school drops', 'स्कूल ड्रॉप के लिए ड्राइवर', 'স্কুল ড্রপের জন্য ড্রাইভার'), description: createLocalizedString('Need a reliable driver for daily school drop-offs and pick-ups. Must have a valid license and good driving record.', 'रोजाना स्कूल छोड़ने और लाने के लिए एक विश्वसनीय ड्राइवर चाहिए। वैध लाइसेंस और अच्छा ड्राइविंग रिकॉर्ड होना चाहिए।', 'প্রতিদিন স্কুল ড্রপ-অফ এবং পিক-আপের জন্য একজন নির্ভরযোগ্য ড্রাইভার প্রয়োজন। বৈধ লাইসেন্স এবং ভাল ড্রাইভিং রেকর্ড থাকতে হবে।'), skills: ['driver'], pay: 300, payFrequency: 'day', location: '110001', distance: 3.1, postedAt: Date.now() - 86400000 * 2 },
  { id: 'j3', employerId: 'e1', employerName: 'Mr. Sharma', employerPhone: '8765432109', employerIsVerified: true, title: createLocalizedString('Urgent Plumber Needed', 'तत्काल प्लम्बर की आवश्यकता है', 'জরুরী প্লাম্বার প্রয়োজন'), description: createLocalizedString('Leaky faucet in the kitchen needs immediate repair.', 'रसोई में टपकते नल की तत्काल मरम्मत की जरूरत है।', 'রান্নাঘরে ফুটো কল অবিলম্বে মেরামত করা প্রয়োজন।'), skills: ['plumber'], pay: 500, payFrequency: 'hour', location: '110002', distance: 6.2, postedAt: Date.now() },
  { id: 'j4', employerId: 'e3', employerName: 'KaamPao Office', employerPhone: '5555555555', employerIsVerified: true, title: createLocalizedString('Office Cleaner', 'ऑफिस क्लीनर', 'অফিস ক্লিনার'), description: createLocalizedString('Daily cleaning for a small office space. Evening hours.', 'छोटे ऑफिस स्पेस के लिए दैनिक सफाई। शाम के घंटे।', 'ছোট অফিস স্থানের জন্য দৈনিক পরিষ্কার। সন্ধ্যার সময়।'), skills: ['cleaner'], pay: 5000, payFrequency: 'month', location: '110001', distance: 0.5, postedAt: Date.now() - 86400000 * 3 },
];

let mockApplications: { [jobId: string]: string[] } = {
  'j1': ['w2'],
  'j2': ['w1', 'w5'],
};

// CHAT MOCK DATA
let mockMessages: Message[] = [
    { id: 'm1', conversationId: 'c1', senderId: 'w1', receiverId: 'e2', text: 'Hello, I have applied for the driver job. I have 5 years of experience.', timestamp: Date.now() - 86400000 * 2, isRead: true },
    { id: 'm2', conversationId: 'c1', senderId: 'e2', receiverId: 'w1', text: 'Thank you for applying, Ramesh. Can you come for a short driving test tomorrow?', timestamp: Date.now() - 86400000, isRead: true },
    { id: 'm3', conversationId: 'c1', senderId: 'w1', receiverId: 'e2', text: 'Yes, absolutely. What time should I come?', timestamp: Date.now() - 3600000, isRead: false },
];
// --- API FUNCTIONS ---

const simulateDelay = (ms: number) => new Promise(res => setTimeout(res, ms));

export const authenticateUser = async (phone: string): Promise<UserProfile | null> => {
  await simulateDelay(500);
  const user = mockUsers.find(u => u.phone === phone);
  return user ? { ...user } : null;
};

export const registerUser = async (userData: { name: string, phone: string, role: UserRole, description?: string, descriptionAudioUrl?: string | null }): Promise<UserProfile> => {
  await simulateDelay(1000);
  if (mockUsers.some(u => u.phone === userData.phone)) {
    throw new Error("User with this phone number already exists.");
  }
  const newUser: UserProfile = {
    id: `u${mockUsers.length + 1}`,
    ...userData,
    location: '110001', // default location for new users
    isVerified: false,
    rating: userData.role === UserRole.WORKER ? 4.0 : undefined, // default rating
    skills: userData.role === UserRole.WORKER ? [] : undefined,
    descriptionAudioUrl: userData.descriptionAudioUrl || undefined,
  };
  mockUsers.push(newUser);
  return { ...newUser };
};


export const fetchNearbyJobs = async (pincode: string): Promise<Job[]> => {
  await simulateDelay(1000);
  // In a real app, this would filter by pincode. Here we return all for demo.
  return [...mockJobs];
};

export const fetchNearbyWorkers = async (pincode: string): Promise<UserProfile[]> => {
  await simulateDelay(1000);
  // In a real app, this would filter by pincode. Here we return all workers.
  return mockUsers.filter(u => u.role === UserRole.WORKER);
};

export const postNewJob = async (jobData: any, user: UserProfile): Promise<Job> => {
    await simulateDelay(800);
    const newJob: Job = {
        id: `j${mockJobs.length + 1}`,
        employerId: user.id,
        employerName: user.name,
        employerPhone: user.phone,
        employerIsVerified: user.isVerified || false,
        title: createLocalizedString(jobData.title, jobData.title, jobData.title), // Simple mock
        description: createLocalizedString(jobData.description, jobData.description, jobData.description),
        skills: jobData.skills,
        pay: jobData.pay,
        payFrequency: jobData.payFrequency,
        location: jobData.location,
        distance: Math.round((Math.random() * 10 + 1) * 10) / 10, // random distance
        postedAt: Date.now(),
    };
    mockJobs.unshift(newJob); // Add to the top of the list
    return newJob;
};

export const fetchJobsByEmployer = async (employerId: string): Promise<Job[]> => {
    await simulateDelay(700);
    return mockJobs.filter(j => j.employerId === employerId);
};

export const fetchApplicantsForJob = async (jobId: string): Promise<UserProfile[]> => {
    await simulateDelay(900);
    const applicantIds = mockApplications[jobId] || [];
    return mockUsers.filter(u => applicantIds.includes(u.id));
};

// --- CHAT API FUNCTIONS ---

export const fetchConversations = async (userId: string): Promise<Conversation[]> => {
    await simulateDelay(600);
    const userMessages = mockMessages.filter(m => m.senderId === userId || m.receiverId === userId);
    const conversationsMap: Map<string, Conversation> = new Map();

    userMessages.forEach(message => {
        const otherParticipantId = message.senderId === userId ? message.receiverId : message.senderId;
        const conversationId = [userId, otherParticipantId].sort().join('-'); // Consistent ID

        if (!conversationsMap.has(conversationId)) {
            const otherUser = mockUsers.find(u => u.id === otherParticipantId);
            if (otherUser) {
                 conversationsMap.set(conversationId, {
                    id: conversationId,
                    participantIds: [userId, otherParticipantId],
                    participants: {
                        [userId]: { id: userId, name: mockUsers.find(u => u.id === userId)!.name },
                        [otherParticipantId]: { id: otherUser.id, name: otherUser.name },
                    },
                    lastMessage: message,
                    unreadCount: 0
                });
            }
        }
        const conversation = conversationsMap.get(conversationId)!;
        if (message.timestamp > conversation.lastMessage.timestamp) {
            conversation.lastMessage = message;
        }
        if (message.receiverId === userId && !message.isRead) {
            conversation.unreadCount++;
        }
    });

    return Array.from(conversationsMap.values()).sort((a, b) => b.lastMessage.timestamp - a.lastMessage.timestamp);
};


export const fetchMessages = async (conversationId: string, currentUserId: string): Promise<Message[]> => {
    await simulateDelay(400);
    // Mark messages as read
    mockMessages.forEach(msg => {
        if (msg.conversationId === conversationId && msg.receiverId === currentUserId) {
            msg.isRead = true;
        }
    });
    return mockMessages.filter(m => m.conversationId === conversationId).sort((a, b) => a.timestamp - b.timestamp);
};

export const sendMessage = async (senderId: string, receiverId: string, text: string): Promise<Message> => {
    await simulateDelay(300);
    const conversationId = [senderId, receiverId].sort().join('-');
    const newMessage: Message = {
        id: `m${mockMessages.length + 1}`,
        conversationId,
        senderId,
        receiverId,
        text,
        timestamp: Date.now(),
        isRead: false
    };
    mockMessages.push(newMessage);

    // Simulate a reply after a short delay for demo purposes
    setTimeout(() => {
        const replyMessage: Message = {
            id: `m${mockMessages.length + 1}`,
            conversationId,
            senderId: receiverId,
            receiverId: senderId,
            text: `Okay, I received your message: "${text}". I will get back to you shortly.`,
            timestamp: Date.now() + 1000,
            isRead: false
        };
        mockMessages.push(replyMessage);
    }, 2000);

    return newMessage;
};