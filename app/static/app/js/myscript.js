// CSRF Setup for AJAX
$.ajaxSetup({
    beforeSend: function(xhr, settings) {
        if (!/^(GET|HEAD|OPTIONS|TRACE)$/i.test(settings.type) && !this.crossDomain) {
            xhr.setRequestHeader("X-CSRFToken", csrfToken);
        }
    }
});

$(document).ready(function () {
    // Owl Carousel Initialization
    $('#slider1, #slider2, #slider3').owlCarousel({
        loop: true,
        margin: 20,
        responsiveClass: true,
        autoplay: true,
        autoplayTimeout: 3000,
        autoplayHoverPause: true,
        navText: [
            '<i class="fa-solid fa-chevron-left"></i>',
            '<i class="fa-solid fa-chevron-right"></i>'
        ],
        responsive: {
            0: {
                items: 1,
                nav: false
            },
            600: {
                items: 2,
                nav: true
            },
            1000: {
                items: 4,
                nav: true
            }
        }
    });

    // Intersection Observer for scroll animations (fade-in-up)
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.fade-in-up').forEach(el => {
        observer.observe(el);
    });

    // Auto-dismiss alerts after 5 seconds
    setTimeout(function() {
        $('.alert-container .alert').fadeOut('slow', function() {
            $(this).remove();
        });
    }, 5000);
});

// Update cart badge function
function updateCartBadge(quantity) {
    if(quantity !== undefined) {
        // Just reload the page to get the updated context processor count, 
        // or we could fetch it via a separate AJAX call. For now, since the 
        // original script didn't update the navbar count dynamically, we will 
        // leave it or we can let the reload handle it if needed. 
        // Ideally, backend should return total cart items.
    }
}

// Cart Quantity Controls
$('.plus-cart').click(function(e) {
    e.preventDefault();
    var id = $(this).attr("pid").toString();
    var eml = $(this).siblings('#quantity');
    var button = $(this);

    // Show loading state
    var originalIcon = button.html();
    button.html('<i class="fa-solid fa-spinner fa-spin fa-lg"></i>');

    $.ajax({
        type: "GET",
        url: "/pluscart/",
        data: { prod_id: id },
        success: function(data) {
            if (data.error) {
                alert(data.error);
                button.attr('disabled', true);
            } else {
                eml.text(data.quantity);
                $("#amount").text(data.amount);
                button.removeAttr('disabled');
            }
        },
        error: function(response) {
            alert(response.responseJSON ? response.responseJSON.error : 'An error occurred');
        },
        complete: function() {
            button.html(originalIcon);
        }
    });
});

$('.minus-cart').click(function(e) {
    e.preventDefault();
    var id = $(this).attr("pid").toString();
    var eml = $(this).siblings('#quantity');
    var button = $(this);
    
    var currentQty = parseInt(eml.text());
    if (currentQty <= 1) return; // Don't go below 1

    var originalIcon = button.html();
    button.html('<i class="fa-solid fa-spinner fa-spin fa-lg"></i>');

    $.ajax({
        type: "GET",
        url: "/minuscart/",
        data: { prod_id: id },
        success: function(data) {
            if(data.quantity !== undefined) {
                eml.text(data.quantity);
                $("#amount").text(data.amount);
                // Re-enable plus button if it was disabled
                button.siblings('.plus-cart').removeAttr('disabled');
            }
        },
        error: function(response) {
            alert(response.responseJSON ? response.responseJSON.error : 'An error occurred');
        },
        complete: function() {
            button.html(originalIcon);
        }
    });
});

$('.remove-cart').click(function(e) {
    e.preventDefault();
    var id = $(this).attr("pid").toString();
    var itemRow = $(this).closest('.row.cart-item-row');
    var button = $(this);
    
    var originalText = button.html();
    button.html('<i class="fa-solid fa-spinner fa-spin"></i> Removing...');

    $.ajax({
        type: "GET",
        url: "/removecart/",
        data: { prod_id: id },
        success: function(data) {
            $("#amount").text(data.amount);
            itemRow.fadeOut(300, function() {
                $(this).remove();
                // If cart is empty, reload page to show empty cart template
                if ($('.cart-item-row').length === 0) {
                    location.reload();
                }
            });
        },
        error: function(response) {
            alert(response.responseJSON ? response.responseJSON.error : 'An error occurred');
            button.html(originalText);
        }
    });
});
