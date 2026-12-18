# Review threads on GitHub

A review thread is a comment attached to a line of the pull request's diff, with its replies. Plain comments on the pull request are not threads. Run these calls with `gh` from the repository.

## Find the pull request

```sh
gh pr view --json number,url,state --jq '{number, url, state}'
```

Without an open pull request on the branch, there is no thread to handle.

## List the unresolved threads

```sh
gh repo view --json owner,name --jq '"\(.owner.login) \(.name)"'
gh api graphql -F owner=<owner> -F repo=<repo> -F number=<number> -f query='
query($owner: String!, $repo: String!, $number: Int!) {
  repository(owner: $owner, name: $repo) {
    pullRequest(number: $number) {
      reviewThreads(first: 100) {
        nodes {
          id
          isResolved
          isOutdated
          path
          line
          originalLine
          comments(first: 50) {
            nodes { author { login __typename } body url }
          }
        }
      }
    }
  }
}' --jq '.data.repository.pullRequest.reviewThreads.nodes[] | select(.isResolved | not)'
```

For each thread:

| Field           | Where                                                                  |
| --------------- | ---------------------------------------------------------------------- |
| Thread ID       | `id`, for the reply                                                    |
| Author          | `comments.nodes[0].author.login`, the one who opened the thread        |
| Opened by a bot | `comments.nodes[0].author.__typename` is `Bot`                         |
| File            | `path`                                                                 |
| Line            | `line`; when it is `null`, the thread is outdated: give `originalLine` |
| Comment         | `comments.nodes[0].body`, then the later replies in order              |

## Reply to a thread

```sh
gh api graphql -F thread=<thread id> -F body=<reply> -f query='
mutation($thread: ID!, $body: String!) {
  addPullRequestReviewThreadReply(input: {pullRequestReviewThreadId: $thread, body: $body}) {
    comment { url }
  }
}' --jq '.data.addPullRequestReviewThreadReply.comment.url'
```

Pass a multi-line reply with `-F body=@<file>`.

## Resolve a thread

Only for a thread opened by a bot.

```sh
gh api graphql -F thread=<thread id> -f query='
mutation($thread: ID!) {
  resolveReviewThread(input: {threadId: $thread}) {
    thread { isResolved }
  }
}' --jq '.data.resolveReviewThread.thread.isResolved'
```
