document.addEventListener('DOMContentLoaded', function() {
    // Inisialisasi tooltip
    const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });

    // Handle modal data diri
    document.querySelector('.timeline-card:nth-child(1) .btn-primary')?.addEventListener('click', function() {
        new bootstrap.Modal(document.getElementById('dataDiriModal')).show();
    });

    // Handle modal dokumen
    document.querySelector('.timeline-card:nth-child(2) .btn-primary')?.addEventListener('click', function() {
        new bootstrap.Modal(document.getElementById('dokumenModal')).show();
    });

    // Handle preview gambar
    document.querySelectorAll('.btn-preview').forEach(btn => {
        btn.addEventListener('click', function() {
            const src = this.getAttribute('data-src');
            const previewModal = new bootstrap.Modal(document.getElementById('previewModal'));
            document.getElementById('previewImage').src = src;
            document.getElementById('downloadBtn').href = src;
            previewModal.show();
        });
    });
// Ganti dropzone dengan input file biasa
document.querySelectorAll('.btn-upload').forEach(btn => {
  btn.addEventListener('click', function() {
    const jenis = this.dataset.jenis;
    document.getElementById('jenisDokumen').value = jenis;
    document.getElementById('uploadFormContainer').style.display = 'block';
  });
});

// Handle file input change
document.getElementById('dokumenFile')?.addEventListener('change', function(e) {
  const fileName = e.target.files[0]?.name || 'Pilih file...';
  const label = e.target.nextElementSibling;
  label.textContent = fileName;
});

// Handle form submission
document.getElementById('uploadDokumenForm')?.addEventListener('submit', async function(e) {
  e.preventDefault();
  
  const formData = new FormData(this);
  const fileInput = document.getElementById('dokumenFile');
  
  if (!fileInput.files[0]) {
    showNotification('error', 'Silakan pilih file terlebih dahulu');
    return;
  }
  
  try {
    const response = await fetch('/jamaah/dokumen/upload', {
      method: 'POST',
      body: formData
    });
    
    const result = await response.json();
    
    if (result.success) {
      showNotification('success', 'Dokumen berhasil diupload!');
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } else {
      showNotification('error', result.error || 'Gagal mengupload dokumen');
    }
  } catch (error) {
    console.error('Error:', error);
    showNotification('error', 'Terjadi kesalahan saat mengupload dokumen');
  }
});

// Cancel upload
document.querySelector('.btn-cancel-upload')?.addEventListener('click', function() {
  document.getElementById('uploadFormContainer').style.display = 'none';
  document.getElementById('dokumenFile').value = '';
  document.querySelector('.custom-file-label').textContent = 'Pilih file...';
});

// Form submission for data diri
document.getElementById('editDataDiriForm')?.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Tampilkan loading state
    const submitBtn = this.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i> Menyimpan...';
    submitBtn.disabled = true;

    try {
        const formData = new FormData(this);
        const response = await fetch('/jamaah/update-data', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(Object.fromEntries(formData))
        });
        
        const result = await response.json();
        
        if (result.success) {
            showNotification('success', result.message);
            
            // Tutup modal setelah 2 detik
            setTimeout(() => {
                const modal = bootstrap.Modal.getInstance(document.getElementById('dataDiriModal'));
                modal.hide();
                window.location.reload();
            }, 2000);
        } else {
            showNotification('error', result.error || 'Gagal memperbarui data');
            submitBtn.innerHTML = originalBtnText;
            submitBtn.disabled = false;
        }
    } catch (error) {
        console.error('Error:', error);
        showNotification('error', 'Terjadi kesalahan saat mengupdate data');
        submitBtn.innerHTML = originalBtnText;
        submitBtn.disabled = false;
    }
});


function showNotification(type, message) {
    // Hapus notifikasi sebelumnya jika ada
    const existingNotif = document.querySelector('.custom-notification');
    if (existingNotif) {
        existingNotif.remove();
    }

    const notification = document.createElement('div');
    notification.className = `custom-notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas fa-${
                type === 'success' ? 'check-circle' : 
                type === 'error' ? 'times-circle' : 
                'info-circle'
            }"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    // Tampilkan notifikasi
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    // Hilangkan setelah 5 detik
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 5000);
}
// Verifikasi Data Diri
document.querySelector('.btn-verify-data')?.addEventListener('click', function() {
  const id = this.dataset.id;
  const modal = new bootstrap.Modal(document.getElementById('verifyDataModal'));
  document.getElementById('verifyDataForm').action = `/staff/jamaah/${id}/verify-data`;
  modal.show();
});

// Verifikasi Final
document.querySelector('.btn-final-verify')?.addEventListener('click', function() {
  const id = this.dataset.id;
  const modal = new bootstrap.Modal(document.getElementById('finalVerifyModal'));
  document.getElementById('finalVerifyForm').action = `/staff/jamaah/${id}/final-verify`;
  modal.show();
});

document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('hidden.bs.modal', function () {
        document.body.style.paddingRight = '';
        document.body.style.overflow = '';
    });
});

// Fungsi inisialisasi Dropzone
function initDropzone(jenisDokumen) {
  // Hancurkan instance dropzone sebelumnya jika ada
  if (this.dropzone) {
    this.dropzone.destroy();
  }

  this.dropzone = new Dropzone("#uploadDokumenForm", {
    url: "/jamaah/dokumen/upload",
    paramName: "dokumen",
    maxFiles: 1,
    maxFilesize: 5, // MB
    acceptedFiles: "image/jpeg,image/png,application/pdf",
    addRemoveLinks: true,
    autoProcessQueue: false,
    dictDefaultMessage: "Seret file kesini atau klik untuk upload",
    dictFallbackMessage: "Browser Anda tidak mendukung upload drag & drop",
    dictFileTooBig: "File terlalu besar ({{filesize}}MB). Maksimal: {{maxFilesize}}MB.",
    dictInvalidFileType: "File jenis ini tidak diizinkan",
    dictResponseError: "Server merespon dengan kode {{statusCode}}",
    dictCancelUpload: "Batalkan upload",
    dictUploadCanceled: "Upload dibatalkan",
    dictRemoveFile: "Hapus file",
    dictMaxFilesExceeded: "Anda hanya dapat mengupload 1 file"
  });

  // Event handler untuk dropzone
  this.dropzone.on("sending", function(file, xhr, formData) {
    formData.append("jenis", jenisDokumen);
    formData.append("id_jamaah", "<%= jamaah.id_jamaah %>");
  });

  this.dropzone.on("success", function(file, response) {
    if (response.success) {
      showNotification('success', 'Dokumen berhasil diupload!');
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } else {
      showNotification('error', response.error || 'Terjadi kesalahan');
      this.removeFile(file);
    }
  });

  this.dropzone.on("error", function(file, message) {
    showNotification('error', message);
    this.removeFile(file);
  });

  // Tombol submit manual
  document.getElementById('submitUpload').addEventListener('click', function() {
    if (this.dropzone.getQueuedFiles().length > 0) {
      this.dropzone.processQueue();
    } else {
      showNotification('warning', 'Silakan pilih file terlebih dahulu');
    }
  }.bind(this));
}


});
