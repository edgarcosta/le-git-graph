const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function loadGetContentView(documentMock, consoleMock) {
    const scriptPath = path.join(__dirname, '..', 'js', 'getContentView.js');
    const scriptSource = fs.readFileSync(scriptPath, 'utf8');
    const context = {
        document: documentMock,
        console: consoleMock || { error() {} }
    };

    vm.createContext(context);
    vm.runInContext(scriptSource, context);

    return context.getContentView;
}

function createDocument(options) {
    const settings = options || {};
    const queryResults = settings.queryResults || {};
    const turboFrame = settings.turboFrame || null;

    return {
        querySelector(selector) {
            return queryResults[selector] || null;
        },
        getElementById(id) {
            if (id === 'repo-content-turbo-frame') {
                return turboFrame;
            }
            return null;
        }
    };
}

test('prefers repo-content-pjax-container over other containers', () => {
    const pjaxContainer = { id: 'repo-content-pjax-container' };
    const repositoryContent = { className: 'repository-content' };
    const turboFrame = { id: 'repo-content-turbo-frame' };
    const documentMock = createDocument({
        queryResults: {
            '#repo-content-pjax-container': pjaxContainer,
            '.repository-content': repositoryContent
        },
        turboFrame
    });

    const getContentView = loadGetContentView(documentMock);

    assert.equal(getContentView(), pjaxContainer);
});

test('falls back to repository-content when pjax container is unavailable', () => {
    const repositoryContent = { className: 'repository-content' };
    const documentMock = createDocument({
        queryResults: {
            '.repository-content': repositoryContent
        }
    });

    const getContentView = loadGetContentView(documentMock);

    assert.equal(getContentView(), repositoryContent);
});

test('falls back to legacy clearfix container when modern containers are unavailable', () => {
    const legacyContainer = { className: 'clearfix' };
    const documentMock = createDocument({
        queryResults: {
            '.clearfix': legacyContainer
        }
    });

    const getContentView = loadGetContentView(documentMock);

    assert.equal(getContentView(), legacyContainer);
});

test('uses repo-content-turbo-frame as a last resort', () => {
    const turboFrame = { id: 'repo-content-turbo-frame' };
    const documentMock = createDocument({ turboFrame });

    const getContentView = loadGetContentView(documentMock);

    assert.equal(getContentView(), turboFrame);
});

test('returns null and logs when no supported container exists', () => {
    const messages = [];
    const documentMock = createDocument();
    const consoleMock = {
        error(message) {
            messages.push(message);
        }
    };

    const getContentView = loadGetContentView(documentMock, consoleMock);

    assert.equal(getContentView(), null);
    assert.deepEqual(messages, ['[Le Git Graph] Could not find content view']);
});
