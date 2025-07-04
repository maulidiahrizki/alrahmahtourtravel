document.getElementById("togglePassword").addEventListener("click", function () {
    let passwordInput = document.getElementById("password");
    let icon = this;
  
    if (passwordInput.type === "password") {
      passwordInput.type = "text";
      icon.classList.remove("fa-eye-slash");
      icon.classList.add("fa-eye");
    } else {
      passwordInput.type = "password";
      icon.classList.remove("fa-eye");
      icon.classList.add("fa-eye-slash");
    }
  });


          // Hover Effect: Saat mouse masuk, overlay muncul
          document.querySelector(".profile-widget-header").addEventListener("mouseenter", function() {
            document.querySelector(".overlay").style.opacity = "1";
        });

        // Saat mouse keluar, overlay hilang
        document.querySelector(".profile-widget-header").addEventListener("mouseleave", function() {
            document.querySelector(".overlay").style.opacity = "0";
        });

        // Script untuk ganti foto profil
        document.getElementById("fileInput").addEventListener("change", function(event) {
            const file = event.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = function(e) {
                    document.getElementById("profileImage").src = e.target.result;
                };
                reader.readAsDataURL(file);
            }
        });
  