// ==========================================
// LOGIKA ANIMASI PINDAH HALAMAN
// ==========================================
function goToPage(url) {
    const currentUrl = window.location.pathname.split('/').pop() || 'index.html';
    if (currentUrl === url) return;

    const isHome = document.getElementById('flyTitle');

    if (isHome) {
        document.body.classList.add('fly-away'); 
    } else if (url === 'index.html') {
        document.body.classList.add('leave-down'); 
    } else {
        document.body.classList.add('leave-page'); 
    }

    setTimeout(() => { window.location.href = url; }, 600);
}

// ==========================================
// MESIN PENGGERAK MENU & TEAM (Biarin utuh)
// ==========================================
function openDetail(title, desc, img) {
    const viewDetail = document.getElementById('viewDetail');
    const modalBox = document.getElementById('modalBox');
    document.getElementById('detailTitle').innerText = title;
    document.getElementById('detailDesc').innerText = desc;
    document.getElementById('detailImg').src = img;
    if (viewDetail && modalBox) {
        viewDetail.style.opacity = '1'; viewDetail.style.visibility = 'visible'; modalBox.style.transform = 'scale(1)';
    }
}
function closeDetail() {
    const viewDetail = document.getElementById('viewDetail');
    const modalBox = document.getElementById('modalBox');
    if (viewDetail && modalBox) {
        viewDetail.style.opacity = '0'; viewDetail.style.visibility = 'hidden'; modalBox.style.transform = 'scale(0.8)';
    }
}
function openTeam(name, age, role, quote, img) {
    const viewTeam = document.getElementById('viewTeamDetail');
    const modalBox = document.getElementById('teamModalBox');
    document.getElementById('teamName').innerText = name;
    document.getElementById('teamAge').innerText = "Umur: " + age;
    document.getElementById('teamRole').innerText = "Status: " + role;
    document.getElementById('teamQuote').innerText = `"${quote}"`;
    document.getElementById('teamImg').src = img;
    if (viewTeam && modalBox) {
        viewTeam.style.opacity = '1'; viewTeam.style.visibility = 'visible'; modalBox.style.transform = 'scale(1)';
    }
}
function closeTeam() {
    const viewTeam = document.getElementById('viewTeamDetail');
    const modalBox = document.getElementById('teamModalBox');
    if (viewTeam && modalBox) {
        viewTeam.style.opacity = '0'; viewTeam.style.visibility = 'hidden'; modalBox.style.transform = 'scale(0.8)';
    }
}

// ==========================================
// LOGIKA GALERI & KOMENTAR PRO MAX
// ==========================================
let currentUser = localStorage.getItem('occupy_user');
let comments = JSON.parse(localStorage.getItem('occupy_comments')) || [];
let replyingToId = null; 

// --- MESIN POP-UP CUSTOM (Biar gak pake pop-up putih jelek lagi) ---
let modalCallback = null;
function showCustomModal(title, isInput, defaultText, callback) {
    let modal = document.getElementById('occupyModal');
    if (!modal) {
        const m = document.createElement('div');
        m.id = 'occupyModal';
        m.className = 'custom-popup';
        m.innerHTML = `
            <div class="popup-box">
                <h3 id="modalTitle" style="margin-top:0; font-size:1.1rem; letter-spacing:1px;">Title</h3>
                <input type="text" id="modalInput" class="custom-input" style="margin-bottom:20px;">
                <div style="display:flex; gap:10px; justify-content:center;">
                    <button onclick="closeCustomModal()" class="custom-btn" style="flex:1; border-color:rgba(255,255,255,0.5);">Batal</button>
                    <button id="modalConfirmBtn" class="custom-btn" style="flex:1; background:white; color:#8a0000; font-weight:bold;">OK</button>
                </div>
            </div>
        `;
        document.body.appendChild(m);
        modal = m;
    }
    
    document.getElementById('modalTitle').innerText = title;
    const input = document.getElementById('modalInput');
    
    if (isInput) {
        input.style.display = 'block';
        input.value = defaultText || '';
        setTimeout(() => input.focus(), 100);
    } else {
        input.style.display = 'none';
    }
    
    modalCallback = callback;
    document.getElementById('modalConfirmBtn').onclick = () => {
        if (modalCallback) modalCallback(input.value);
        closeCustomModal();
    };
    
    modal.classList.add('show');
}

function closeCustomModal() {
    const modal = document.getElementById('occupyModal');
    if (modal) modal.classList.remove('show');
    modalCallback = null;
}

// --- INISIALISASI ---
function initAuth() {
    const authArea = document.getElementById('authArea');
    const postArea = document.getElementById('postArea');
    const usernameInput = document.getElementById('usernameInput');
    const commentInput = document.getElementById('commentInput');

    if (!authArea) return; 

    if (currentUser) {
        authArea.classList.add('hidden');
        postArea.classList.remove('hidden');
        document.getElementById('displayName').innerText = currentUser;
        
        if (commentInput) commentInput.onkeydown = (e) => { if(e.key === 'Enter') postComment(); };
    } else {
        authArea.classList.remove('hidden');
        postArea.classList.add('hidden');
        
        if (usernameInput) usernameInput.onkeydown = (e) => { if(e.key === 'Enter') saveName(); };
    }
    renderComments();
}

function saveName() {
    const name = document.getElementById('usernameInput').value.trim();
    if (name) {
        localStorage.setItem('occupy_user', name);
        currentUser = name;
        initAuth();
    } else {
        showCustomModal("Namanya diisi dulu dong, Sayang!", false, "", null);
    }
}

function changeName() {
    localStorage.removeItem('occupy_user');
    currentUser = null;
    initAuth();
}

// --- KIRIM KOMEN / REPLY ---
function postComment() {
    const input = document.getElementById('commentInput');
    const text = input.value.trim();
    if (!text) return;

    if (replyingToId) {
        const parentComment = comments.find(c => c.id === replyingToId);
        if (parentComment) {
            parentComment.replies.push({
                id: Date.now(),
                author: currentUser,
                text: text,
                likedBy: [],
                dislikedBy: []
            });
        }
        cancelReply(); 
    } else {
        comments.push({
            id: Date.now(),
            author: currentUser,
            text: text,
            likedBy: [],
            dislikedBy: [],
            replies: []
        });
    }
    updateStorage();
    input.value = '';
}

// --- MODE REPLY ---
function replyComment(parentId, targetAuthor) {
    if (!currentUser) return showCustomModal("Bikin nama dulu di bawah sebelum balas!", false, "", null);
    
    replyingToId = parentId;
    const input = document.getElementById('commentInput');
    input.placeholder = `Replying to ${targetAuthor}...`;
    input.value = `@${targetAuthor} `;
    input.focus();
    
    if (!document.getElementById('cancelBtn')) {
        const cancelBtn = document.createElement('span');
        cancelBtn.id = 'cancelBtn';
        cancelBtn.innerHTML = ' (Cancel)';
        cancelBtn.style.cssText = 'color: #ffaaaa; cursor: pointer; font-size: 0.7rem; margin-left: 10px;';
        cancelBtn.onclick = cancelReply;
        document.getElementById('displayName').parentNode.appendChild(cancelBtn);
    }
}

function cancelReply() {
    replyingToId = null;
    const input = document.getElementById('commentInput');
    input.placeholder = "Tulis kesan / komentar...";
    input.value = '';
    const btn = document.getElementById('cancelBtn');
    if (btn) btn.remove();
}

// --- EDIT & DELETE PAKAI CUSTOM MODAL ---
function editComment(commentId, replyId) {
    const parent = comments.find(c => c.id === commentId);
    let target = (replyId !== null) ? parent.replies.find(r => r.id === replyId) : parent;
    
    showCustomModal("Edit Komentar", true, target.text, (newText) => {
        if (newText.trim()) {
            target.text = newText.trim();
            updateStorage();
        }
    });
}

function deleteComment(id) {
    showCustomModal("Yakin mau hapus komentar ini?", false, "", () => {
        comments = comments.filter(c => c.id !== id);
        updateStorage();
    });
}

function deleteReply(parentId, replyId) {
    showCustomModal("Yakin mau hapus balasan ini?", false, "", () => {
        const parent = comments.find(c => c.id === parentId);
        if (parent) {
            parent.replies = parent.replies.filter(r => r.id !== replyId);
            updateStorage();
        }
    });
}

// --- SISTEM LIKE/DISLIKE (UDAH DI-FIX BIAR GAK NYASAR) ---
function handleVote(commentId, replyId, type) {
    if (!currentUser) return showCustomModal("Bikin nama dulu buat nge-vote!", false, "", null);

    const parent = comments.find(c => c.id === commentId);
    let target = (replyId !== null) ? parent.replies.find(r => r.id === replyId) : parent;

    if (!target.likedBy) target.likedBy = [];
    if (!target.dislikedBy) target.dislikedBy = [];

    const hasLiked = target.likedBy.includes(currentUser);
    const hasDisliked = target.dislikedBy.includes(currentUser);

    if (type === 'like') {
        if (hasLiked) {
            target.likedBy = target.likedBy.filter(u => u !== currentUser);
        } else {
            target.likedBy.push(currentUser);
            target.dislikedBy = target.dislikedBy.filter(u => u !== currentUser);
        }
    } else if (type === 'dislike') {
        if (hasDisliked) {
            target.dislikedBy = target.dislikedBy.filter(u => u !== currentUser);
        } else {
            target.dislikedBy.push(currentUser);
            target.likedBy = target.likedBy.filter(u => u !== currentUser);
        }
    }
    updateStorage();
}

function updateStorage() {
    localStorage.setItem('occupy_comments', JSON.stringify(comments));
    renderComments();
}

// --- RENDER SEMUA KOMEN ---
function renderComments() {
    const list = document.getElementById('commentList');
    if (!list) return; 

    list.innerHTML = '';
    
    if (comments.length === 0) {
        list.innerHTML = '<div style="text-align:center; opacity:0.5; margin-top:50px;">Belum ada komentar. Jadilah yang pertama!</div>';
        return;
    }

    const isAdmin = (currentUser === 'admin' || currentUser === 'Boston' || currentUser === 'Mario Simorangkir');

    comments.forEach(c => {
        let repliesHTML = '';
        
        (c.replies || []).forEach(r => {
            const rLikes = (r.likedBy || []).length;
            const rDislikes = (r.dislikedBy || []).length;
            const rEditBtn = (r.author === currentUser || isAdmin) ? `<span class="action-btn" style="color: #aaccff;" onclick="editComment(${c.id}, ${r.id})">✏️ Edit</span>` : '';
            const rDeleteBtn = (r.author === currentUser || isAdmin) ? `<span class="action-btn" style="color: #ff6666;" onclick="deleteReply(${c.id}, ${r.id})">🗑️</span>` : '';
            
            repliesHTML += `
                <div class="reply-box">
                    <div class="comment-author">${r.author} (Reply)</div>
                    <div class="comment-text">${r.text}</div>
                    <div class="comment-actions">
                        <span class="action-btn" onclick="handleVote(${c.id}, ${r.id}, 'like')">👍 ${rLikes}</span>
                        <span class="action-btn" onclick="handleVote(${c.id}, ${r.id}, 'dislike')">👎 ${rDislikes}</span>
                        <span class="action-btn" onclick="replyComment(${c.id}, '${r.author}')">💬 Reply</span>
                        ${rEditBtn}
                        ${rDeleteBtn}
                    </div>
                </div>
            `;
        });

        const cLikes = (c.likedBy || []).length;
        const cDislikes = (c.dislikedBy || []).length;
        const cEditBtn = (c.author === currentUser || isAdmin) ? `<span class="action-btn" style="color: #aaccff;" onclick="editComment(${c.id}, null)">✏️ Edit</span>` : '';
        const cDeleteBtn = (c.author === currentUser || isAdmin) ? `<span class="action-btn" style="color: #ff6666;" onclick="deleteComment(${c.id})">🗑️ Delete</span>` : '';

        const commentHTML = `
            <div class="comment-box">
                <div class="comment-author">${c.author}</div>
                <div class="comment-text">${c.text}</div>
                <div class="comment-actions">
                    <span class="action-btn" onclick="handleVote(${c.id}, null, 'like')">👍 ${cLikes}</span>
                    <span class="action-btn" onclick="handleVote(${c.id}, null, 'dislike')">👎 ${cDislikes}</span>
                    <span class="action-btn" onclick="replyComment(${c.id}, '${c.author}')">💬 Reply</span>
                    ${cEditBtn}
                    ${cDeleteBtn}
                </div>
                ${repliesHTML}
            </div>
        `;
        list.innerHTML += commentHTML;
    });
    
    list.scrollTop = list.scrollHeight;
}

// ZOOM GALERI (Biarin utuh)
function openGalleryModal(imageSrc) {
    const modal = document.getElementById('zoomGalleryModal');
    const modalImg = document.getElementById('zoomGalleryImg');
    if (modal && modalImg) {
        modalImg.src = imageSrc; modal.style.visibility = 'visible'; modal.style.opacity = '1';
        setTimeout(() => { modalImg.style.transform = 'scale(1)'; }, 50);
    }
}
function closeGalleryModal() {
    const modal = document.getElementById('zoomGalleryModal');
    const modalImg = document.getElementById('zoomGalleryImg');
    if (modal && modalImg) {
        modalImg.style.transform = 'scale(0.8)'; modal.style.opacity = '0';
        setTimeout(() => { modal.style.visibility = 'hidden'; modalImg.src = ''; }, 400); 
    }
}

document.addEventListener("DOMContentLoaded", function() {
    initAuth();
});