import {
    addDoc,
    collection,
    doc,
    getDocs,
    orderBy,
    query,
    runTransaction,
    serverTimestamp,
    updateDoc,
    where,
} from 'firebase/firestore';
import { sanitizePlainText, sanitizeTicketFields } from './inputSanitize.js';
import { formatTicketPublicId, getTicketPeriod } from './ticketPublicId.js';

async function resolveUserEmail(user) {
    let email = String(user?.email || '').trim();
    if (email || !user?.getIdTokenResult) {
        return email;
    }
    try {
        const token = await user.getIdTokenResult();
        email = String(token.claims?.email || '').trim();
    } catch {
        /* ignore */
    }
    return email;
}

export async function createTicket(db, user, payload) {
    const safe = sanitizeTicketFields(payload);
    const period = getTicketPeriod();
    const email = await resolveUserEmail(user);
    if (!email) {
        throw new Error('تعذر قراءة بريد الحساب. سجّل الخروج ثم ادخل مرة أخرى.');
    }

    const counterRef = doc(db, 'counters', `ticket-${period}`);
    const ticketRef = doc(collection(db, 'tickets'));

    const { publicId } = await runTransaction(db, async (transaction) => {
        const counterSnap = await transaction.get(counterRef);
        const storedSeq = counterSnap.exists() ? Number(counterSnap.data().seq) || 0 : 0;
        const nextSeq = counterSnap.exists() ? storedSeq + 1 : 1;
        const id = formatTicketPublicId(period, nextSeq);

        if (counterSnap.exists()) {
            transaction.update(counterRef, { seq: nextSeq });
        } else {
            transaction.set(counterRef, { seq: nextSeq });
        }
        transaction.set(ticketRef, {
            uid: user.uid,
            email,
            title: safe.title,
            body: safe.body,
            priority: safe.priority,
            status: 'open',
            publicId: id,
            ticketPeriod: period,
            ticketSeq: Math.floor(nextSeq),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
        });

        return { publicId: id, ticketSeq: nextSeq, ticketPeriod: period };
    });

    try {
        await addDoc(collection(db, 'tickets', ticketRef.id, 'messages'), {
            text: safe.body,
            authorRole: 'client',
            authorUid: user.uid,
            authorEmail: email,
            createdAt: serverTimestamp(),
        });
    } catch (error) {
        console.warn('createTicket message', error);
    }

    return { id: ticketRef.id, publicId };
}

export async function fetchTicketMessages(db, ticketId) {
    try {
        let snapshot;
        try {
            const q = query(
                collection(db, 'tickets', ticketId, 'messages'),
                orderBy('createdAt', 'asc')
            );
            snapshot = await getDocs(q);
        } catch {
            snapshot = await getDocs(collection(db, 'tickets', ticketId, 'messages'));
        }

        const messages = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
        messages.sort((a, b) => {
            const aTime = a.createdAt?.toMillis?.() || 0;
            const bTime = b.createdAt?.toMillis?.() || 0;
            return aTime - bTime;
        });
        return messages;
    } catch (error) {
        console.warn('fetchTicketMessages', ticketId, error);
        return [];
    }
}

export async function addTicketMessage(db, ticketId, user, text, authorRole) {
    const trimmed = sanitizePlainText(text, 5000);
    if (!trimmed) {
        throw new Error('اكتب نص الرد قبل الإرسال.');
    }

    await addDoc(collection(db, 'tickets', ticketId, 'messages'), {
        text: trimmed,
        authorRole,
        authorUid: user.uid,
        authorEmail: user.email || '',
        createdAt: serverTimestamp(),
    });

    const patch = {
        updatedAt: serverTimestamp(),
    };
    if (authorRole === 'admin') {
        patch.lastReplyBy = 'admin';
        patch.lastReplyAt = serverTimestamp();
    } else {
        patch.lastReplyBy = 'client';
        patch.lastReplyAt = serverTimestamp();
    }

    await updateDoc(doc(db, 'tickets', ticketId), patch);
}

export async function fetchUserTickets(db, uid) {
    const q = query(collection(db, 'tickets'), where('uid', '==', uid));
    const snapshot = await getDocs(q);
    const tickets = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
    tickets.sort((a, b) => {
        const aTime = a.updatedAt?.toMillis?.() || a.createdAt?.toMillis?.() || 0;
        const bTime = b.updatedAt?.toMillis?.() || b.createdAt?.toMillis?.() || 0;
        return bTime - aTime;
    });
    return tickets;
}

function ticketCreatedAtMs(ticket) {
    return ticket.createdAt?.toMillis?.() || 0;
}

/** لوحة الأدمن: الأحدث إنشاءً في الأعلى */
export function sortTicketsForAdmin(tickets) {
    return [...tickets].sort((a, b) => {
        const aCreated = ticketCreatedAtMs(a);
        const bCreated = ticketCreatedAtMs(b);
        if (bCreated !== aCreated) {
            return bCreated - aCreated;
        }
        const aSeq = Number(a.ticketSeq) || 0;
        const bSeq = Number(b.ticketSeq) || 0;
        return bSeq - aSeq;
    });
}

export function ticketActivityAtMs(ticket) {
    return (
        ticket.lastReplyAt?.toMillis?.() ||
        ticket.updatedAt?.toMillis?.() ||
        ticket.createdAt?.toMillis?.() ||
        0
    );
}

/** تذكرة لم يُطّلع عليها الأدمن بعد آخر نشاط (فتح جديد أو رد عميل) */
export function isTicketNewForAdmin(ticket) {
    const seenAt = ticket.adminSeenAt?.toMillis?.() || 0;
    const activityAt = ticketActivityAtMs(ticket);
    return activityAt > seenAt;
}

export async function markTicketSeenByAdmin(db, ticketId) {
    await updateDoc(doc(db, 'tickets', ticketId), {
        adminSeenAt: serverTimestamp(),
    });
}

export async function fetchAllTickets(db) {
    const snapshot = await getDocs(collection(db, 'tickets'));
    const tickets = snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
    return sortTicketsForAdmin(tickets);
}

export async function fetchTicketsWithMessages(db, tickets) {
    if (!tickets.length) return [];
    return Promise.all(
        tickets.map(async (ticket) => {
            const messages = await fetchTicketMessages(db, ticket.id);
            return { ...ticket, messages };
        })
    );
}

export async function updateTicketStatus(db, ticketId, status) {
    await updateDoc(doc(db, 'tickets', ticketId), {
        status,
        updatedAt: serverTimestamp(),
    });
}
