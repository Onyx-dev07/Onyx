// © Author: Ultron
// https://discord.gg/QnWNz2dKCE

const EMOJI_REGEX = /\p{Extended_Pictographic}/gu;
const ZALGO_REGEX = /[\u0300-\u036f\u1ab0-\u1aff\u1dc0-\u1dff\u20d0-\u20ff\ufe20-\ufe2f]/gu;
const IMAGE_EXTENSION_REGEX = /\.(png|jpe?g|gif|webp|bmp|avif)$/i;

const NSFW_LINK_REGEX = new RegExp(
        [
                '(?:https?:\\/\\/)?(?:www\\.)?(?:',
                'porn(?:hub)?|xvideos|redtube|youporn|xnxx|xhamster|spankbang|',
                'brazzers|rule34|r34|e-hentai|exhentai|chaturbate|livejasmin|onlyfans',
                ')\\.[a-z]{2,}',
                '|https?:\\/\\/[^\\s]*\\/(?:nsfw|xxx|porn|hentai)(?:\\/|[?#]|$)'
        ].join(''),
        'i'
);

const NSFW_TERM_REGEX = /\b(?:nsfw|porn(?:hub)?|xxx|hentai|nude|sexual|rule34|r34|onlyfans|fetish|incest)\b/i;

const LIMITS = {
        emoji: 5,
        attachments: 3,
        similarMessages: 3,
        characters: 500,
        newLines: 10,
        zalgo: 3,
};

function countEmojis(content) {
        const matches = String(content || '').match(EMOJI_REGEX);
        return matches ? matches.length : 0;
}

function containsNSFWLink(content) {
        return NSFW_LINK_REGEX.test(String(content || ''));
}

function countAttachments(attachments) {
        return attachments ? attachments.size || 0 : 0;
}

function countZalgoCharacters(content) {
        const matches = String(content || '').match(ZALGO_REGEX);
        return matches ? matches.length : 0;
}

function countNewLines(content) {
        const matches = String(content || '').match(/\n/g);
        return matches ? matches.length : 0;
}

function exceedsCharacterLimit(content, limit = LIMITS.characters) {
        return String(content || '').length > limit;
}

function normalizeSimilarContent(content) {
        return String(content || '')
                .toLowerCase()
                .replace(/\s+/g, ' ')
                .trim();
}

function isImageAttachment(attachment) {
        if (!attachment) return false;
        if (typeof attachment.contentType === 'string' && attachment.contentType.startsWith('image/')) return true;
        return IMAGE_EXTENSION_REGEX.test(attachment.name || '');
}

function hasNSFWImage(attachments) {
        if (!attachments || typeof attachments.values !== 'function') return false;

        for (const attachment of attachments.values()) {
                if (!isImageAttachment(attachment)) continue;
                const label = `${attachment.name || ''} ${attachment.description || ''}`;
                if (NSFW_TERM_REGEX.test(label)) return true;
        }

        return false;
}

module.exports = {
        LIMITS,
        containsNSFWLink,
        countAttachments,
        countEmojis,
        countNewLines,
        countZalgoCharacters,
        exceedsCharacterLimit,
        hasNSFWImage,
        normalizeSimilarContent,
};
