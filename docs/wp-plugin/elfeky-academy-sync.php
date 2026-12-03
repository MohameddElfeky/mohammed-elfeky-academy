<?php
/**
 * Plugin Name: أكاديمية الأستاذ محمد الفقي - مزامنة الدروس
 * Description: إضافة خفيفة ومجانية تضيف قسم "دروس الأكاديمية" في ووردبريس وترسله تلقائيًا عند النشر إلى منصة أكاديمية الأستاذ محمد الفقي.
 * Version: 1.0.0
 * Author: Mohammed El-Feky Academy
 */

if (!defined('ABSPATH')) exit;

add_action('init', function () {
    register_post_type('academy_lessons', [
        'labels' => [
            'name' => 'دروس الأكاديمية',
            'singular_name' => 'درس أكاديمية',
            'add_new_item' => 'إضافة درس جديد للأكاديمية',
        ],
        'public' => true,
        'show_in_rest' => true,
        'rest_base' => 'lessons',
        'supports' => ['title', 'editor', 'excerpt', 'thumbnail'],
        'menu_icon' => 'dashicons-welcome-learn-more',
    ]);
});

// Auto-push to Next.js Academy when a post/lesson is published
add_action('publish_post', 'elfeky_push_to_academy', 10, 2);
add_action('publish_academy_lessons', 'elfeky_push_to_academy', 10, 2);

function elfeky_push_to_academy($post_id, $post) {
    $academy_webhook = defined('ELFEKY_ACADEMY_WEBHOOK') ? ELFEKY_ACADEMY_WEBHOOK : '';
    $secret = defined('ELFEKY_ACADEMY_SECRET') ? ELFEKY_ACADEMY_SECRET : 'elfeky-wp-sync-2026';
    if (empty($academy_webhook)) return;

    $payload = [
        'wp_post_id' => $post_id,
        'title' => get_the_title($post_id),
        'summary' => wp_strip_all_tags($post->post_content),
        'video_url' => get_post_meta($post_id, 'video_url', true),
        'unit_id' => intval(get_post_meta($post_id, 'unit_id', true)) ?: 1,
    ];

    wp_remote_post($academy_webhook, [
        'headers' => [
            'Content-Type' => 'application/json',
            'x-academy-secret' => $secret,
        ],
        'body' => wp_json_encode($payload),
        'timeout' => 10,
    ]);
}
