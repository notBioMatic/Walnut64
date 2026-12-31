(() => {
  // src/engines.js
  var versions = ["19", "18", "17.1"];
  var defaultVersion = versions[0];
  function workerPath(version2) {
    if (!versions.includes(version2)) throw new RangeError("Unknown engine");
    return version2 === "17.1" ? "stockfish-17.1-lite-single-03e3232.js" : "stockfish-" + version2 + "-lite-single.js";
  }

  // node_modules/chess.js/dist/esm/chess.js
  function rootNode(comment) {
    return comment !== null ? { comment, variations: [] } : { variations: [] };
  }
  function node(move3, suffix, nag, comment, variations) {
    const node2 = { move: move3, variations };
    if (suffix) {
      node2.suffix = suffix;
    }
    if (nag) {
      node2.nag = nag;
    }
    if (comment !== null) {
      node2.comment = comment;
    }
    return node2;
  }
  function lineToTree(...nodes) {
    const [root, ...rest] = nodes;
    let parent = root;
    for (const child of rest) {
      if (child !== null) {
        parent.variations = [child, ...child.variations];
        child.variations = [];
        parent = child;
      }
    }
    return root;
  }
  function pgn(headers, game2) {
    if (game2.marker && game2.marker.comment) {
      let node2 = game2.root;
      while (true) {
        const next = node2.variations[0];
        if (!next) {
          node2.comment = game2.marker.comment;
          break;
        }
        node2 = next;
      }
    }
    return {
      headers,
      root: game2.root,
      result: (game2.marker && game2.marker.result) ?? void 0
    };
  }
  function peg$subclass(child, parent) {
    function C() {
      this.constructor = child;
    }
    C.prototype = parent.prototype;
    child.prototype = new C();
  }
  function peg$SyntaxError(message, expected, found, location2) {
    var self = Error.call(this, message);
    if (Object.setPrototypeOf) {
      Object.setPrototypeOf(self, peg$SyntaxError.prototype);
    }
    self.expected = expected;
    self.found = found;
    self.location = location2;
    self.name = "SyntaxError";
    return self;
  }
  peg$subclass(peg$SyntaxError, Error);
  function peg$padEnd(str, targetLength, padString) {
    padString = padString || " ";
    if (str.length > targetLength) {
      return str;
    }
    targetLength -= str.length;
    padString += padString.repeat(targetLength);
    return str + padString.slice(0, targetLength);
  }
  peg$SyntaxError.prototype.format = function(sources) {
    var str = "Error: " + this.message;
    if (this.location) {
      var src = null;
      var k;
      for (k = 0; k < sources.length; k++) {
        if (sources[k].source === this.location.source) {
          src = sources[k].text.split(/\r\n|\n|\r/g);
          break;
        }
      }
      var s = this.location.start;
      var offset_s = this.location.source && typeof this.location.source.offset === "function" ? this.location.source.offset(s) : s;
      var loc = this.location.source + ":" + offset_s.line + ":" + offset_s.column;
      if (src) {
        var e = this.location.end;
        var filler = peg$padEnd("", offset_s.line.toString().length, " ");
        var line2 = src[s.line - 1];
        var last = s.line === e.line ? e.column : line2.length + 1;
        var hatLen = last - s.column || 1;
        str += "\n --> " + loc + "\n" + filler + " |\n" + offset_s.line + " | " + line2 + "\n" + filler + " | " + peg$padEnd("", s.column - 1, " ") + peg$padEnd("", hatLen, "^");
      } else {
        str += "\n at " + loc;
      }
    }
    return str;
  };
  peg$SyntaxError.buildMessage = function(expected, found) {
    var DESCRIBE_EXPECTATION_FNS = {
      literal: function(expectation) {
        return '"' + literalEscape(expectation.text) + '"';
      },
      class: function(expectation) {
        var escapedParts = expectation.parts.map(function(part) {
          return Array.isArray(part) ? classEscape(part[0]) + "-" + classEscape(part[1]) : classEscape(part);
        });
        return "[" + (expectation.inverted ? "^" : "") + escapedParts.join("") + "]";
      },
      any: function() {
        return "any character";
      },
      end: function() {
        return "end of input";
      },
      other: function(expectation) {
        return expectation.description;
      }
    };
    function hex(ch) {
      return ch.charCodeAt(0).toString(16).toUpperCase();
    }
    function literalEscape(s) {
      return s.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\0/g, "\\0").replace(/\t/g, "\\t").replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/[\x00-\x0F]/g, function(ch) {
        return "\\x0" + hex(ch);
      }).replace(/[\x10-\x1F\x7F-\x9F]/g, function(ch) {
        return "\\x" + hex(ch);
      });
    }
    function classEscape(s) {
      return s.replace(/\\/g, "\\\\").replace(/\]/g, "\\]").replace(/\^/g, "\\^").replace(/-/g, "\\-").replace(/\0/g, "\\0").replace(/\t/g, "\\t").replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/[\x00-\x0F]/g, function(ch) {
        return "\\x0" + hex(ch);
      }).replace(/[\x10-\x1F\x7F-\x9F]/g, function(ch) {
        return "\\x" + hex(ch);
      });
    }
    function describeExpectation(expectation) {
      return DESCRIBE_EXPECTATION_FNS[expectation.type](expectation);
    }
    function describeExpected(expected2) {
      var descriptions = expected2.map(describeExpectation);
      var i, j;
      descriptions.sort();
      if (descriptions.length > 0) {
        for (i = 1, j = 1; i < descriptions.length; i++) {
          if (descriptions[i - 1] !== descriptions[i]) {
            descriptions[j] = descriptions[i];
            j++;
          }
        }
        descriptions.length = j;
      }
      switch (descriptions.length) {
        case 1:
          return descriptions[0];
        case 2:
          return descriptions[0] + " or " + descriptions[1];
        default:
          return descriptions.slice(0, -1).join(", ") + ", or " + descriptions[descriptions.length - 1];
      }
    }
    function describeFound(found2) {
      return found2 ? '"' + literalEscape(found2) + '"' : "end of input";
    }
    return "Expected " + describeExpected(expected) + " but " + describeFound(found) + " found.";
  };
  function peg$parse(input, options) {
    options = options !== void 0 ? options : {};
    var peg$FAILED = {};
    var peg$source = options.grammarSource;
    var peg$startRuleFunctions = { pgn: peg$parsepgn };
    var peg$startRuleFunction = peg$parsepgn;
    var peg$c0 = "[";
    var peg$c1 = '"';
    var peg$c2 = "]";
    var peg$c3 = ".";
    var peg$c4 = "O-O-O";
    var peg$c5 = "O-O";
    var peg$c6 = "0-0-0";
    var peg$c7 = "0-0";
    var peg$c8 = "$";
    var peg$c9 = "{";
    var peg$c10 = "}";
    var peg$c11 = ";";
    var peg$c12 = "(";
    var peg$c13 = ")";
    var peg$c14 = "1-0";
    var peg$c15 = "0-1";
    var peg$c16 = "1/2-1/2";
    var peg$c17 = "*";
    var peg$r0 = /^[a-zA-Z]/;
    var peg$r1 = /^[^"]/;
    var peg$r2 = /^[0-9]/;
    var peg$r3 = /^[.]/;
    var peg$r4 = /^[a-zA-Z1-8\-=]/;
    var peg$r5 = /^[+#]/;
    var peg$r6 = /^[!?]/;
    var peg$r7 = /^[^}]/;
    var peg$r8 = /^[^\r\n]/;
    var peg$r9 = /^[ \t\r\n]/;
    var peg$e0 = peg$otherExpectation("tag pair");
    var peg$e1 = peg$literalExpectation("[", false);
    var peg$e2 = peg$literalExpectation('"', false);
    var peg$e3 = peg$literalExpectation("]", false);
    var peg$e4 = peg$otherExpectation("tag name");
    var peg$e5 = peg$classExpectation([["a", "z"], ["A", "Z"]], false, false);
    var peg$e6 = peg$otherExpectation("tag value");
    var peg$e7 = peg$classExpectation(['"'], true, false);
    var peg$e8 = peg$otherExpectation("move number");
    var peg$e9 = peg$classExpectation([["0", "9"]], false, false);
    var peg$e10 = peg$literalExpectation(".", false);
    var peg$e11 = peg$classExpectation(["."], false, false);
    var peg$e12 = peg$otherExpectation("standard algebraic notation");
    var peg$e13 = peg$literalExpectation("O-O-O", false);
    var peg$e14 = peg$literalExpectation("O-O", false);
    var peg$e15 = peg$literalExpectation("0-0-0", false);
    var peg$e16 = peg$literalExpectation("0-0", false);
    var peg$e17 = peg$classExpectation([["a", "z"], ["A", "Z"], ["1", "8"], "-", "="], false, false);
    var peg$e18 = peg$classExpectation(["+", "#"], false, false);
    var peg$e19 = peg$otherExpectation("suffix annotation");
    var peg$e20 = peg$classExpectation(["!", "?"], false, false);
    var peg$e21 = peg$otherExpectation("NAG");
    var peg$e22 = peg$literalExpectation("$", false);
    var peg$e23 = peg$otherExpectation("brace comment");
    var peg$e24 = peg$literalExpectation("{", false);
    var peg$e25 = peg$classExpectation(["}"], true, false);
    var peg$e26 = peg$literalExpectation("}", false);
    var peg$e27 = peg$otherExpectation("rest of line comment");
    var peg$e28 = peg$literalExpectation(";", false);
    var peg$e29 = peg$classExpectation(["\r", "\n"], true, false);
    var peg$e30 = peg$otherExpectation("variation");
    var peg$e31 = peg$literalExpectation("(", false);
    var peg$e32 = peg$literalExpectation(")", false);
    var peg$e33 = peg$otherExpectation("game termination marker");
    var peg$e34 = peg$literalExpectation("1-0", false);
    var peg$e35 = peg$literalExpectation("0-1", false);
    var peg$e36 = peg$literalExpectation("1/2-1/2", false);
    var peg$e37 = peg$literalExpectation("*", false);
    var peg$e38 = peg$otherExpectation("whitespace");
    var peg$e39 = peg$classExpectation([" ", "	", "\r", "\n"], false, false);
    var peg$f0 = function(headers, game2) {
      return pgn(headers, game2);
    };
    var peg$f1 = function(tagPairs) {
      return Object.fromEntries(tagPairs);
    };
    var peg$f2 = function(tagName, tagValue) {
      return [tagName, tagValue];
    };
    var peg$f3 = function(root, marker) {
      return { root, marker };
    };
    var peg$f4 = function(comment, moves) {
      return lineToTree(rootNode(comment), ...moves.flat());
    };
    var peg$f5 = function(san, suffix, nag, comment, variations) {
      return node(san, suffix, nag, comment, variations);
    };
    var peg$f6 = function(nag) {
      return nag;
    };
    var peg$f7 = function(comment) {
      return comment.replace(/[\r\n]+/g, " ");
    };
    var peg$f8 = function(comment) {
      return comment.trim();
    };
    var peg$f9 = function(line2) {
      return line2;
    };
    var peg$f10 = function(result2, comment) {
      return { result: result2, comment };
    };
    var peg$currPos = options.peg$currPos | 0;
    var peg$posDetailsCache = [{ line: 1, column: 1 }];
    var peg$maxFailPos = peg$currPos;
    var peg$maxFailExpected = options.peg$maxFailExpected || [];
    var peg$silentFails = options.peg$silentFails | 0;
    var peg$result;
    if (options.startRule) {
      if (!(options.startRule in peg$startRuleFunctions)) {
        throw new Error(`Can't start parsing from rule "` + options.startRule + '".');
      }
      peg$startRuleFunction = peg$startRuleFunctions[options.startRule];
    }
    function peg$literalExpectation(text, ignoreCase) {
      return { type: "literal", text, ignoreCase };
    }
    function peg$classExpectation(parts, inverted, ignoreCase) {
      return { type: "class", parts, inverted, ignoreCase };
    }
    function peg$endExpectation() {
      return { type: "end" };
    }
    function peg$otherExpectation(description) {
      return { type: "other", description };
    }
    function peg$computePosDetails(pos) {
      var details = peg$posDetailsCache[pos];
      var p;
      if (details) {
        return details;
      } else {
        if (pos >= peg$posDetailsCache.length) {
          p = peg$posDetailsCache.length - 1;
        } else {
          p = pos;
          while (!peg$posDetailsCache[--p]) {
          }
        }
        details = peg$posDetailsCache[p];
        details = {
          line: details.line,
          column: details.column
        };
        while (p < pos) {
          if (input.charCodeAt(p) === 10) {
            details.line++;
            details.column = 1;
          } else {
            details.column++;
          }
          p++;
        }
        peg$posDetailsCache[pos] = details;
        return details;
      }
    }
    function peg$computeLocation(startPos, endPos, offset) {
      var startPosDetails = peg$computePosDetails(startPos);
      var endPosDetails = peg$computePosDetails(endPos);
      var res = {
        source: peg$source,
        start: {
          offset: startPos,
          line: startPosDetails.line,
          column: startPosDetails.column
        },
        end: {
          offset: endPos,
          line: endPosDetails.line,
          column: endPosDetails.column
        }
      };
      return res;
    }
    function peg$fail(expected) {
      if (peg$currPos < peg$maxFailPos) {
        return;
      }
      if (peg$currPos > peg$maxFailPos) {
        peg$maxFailPos = peg$currPos;
        peg$maxFailExpected = [];
      }
      peg$maxFailExpected.push(expected);
    }
    function peg$buildStructuredError(expected, found, location2) {
      return new peg$SyntaxError(
        peg$SyntaxError.buildMessage(expected, found),
        expected,
        found,
        location2
      );
    }
    function peg$parsepgn() {
      var s0, s1, s2;
      s0 = peg$currPos;
      s1 = peg$parsetagPairSection();
      s2 = peg$parsemoveTextSection();
      s0 = peg$f0(s1, s2);
      return s0;
    }
    function peg$parsetagPairSection() {
      var s0, s1, s2;
      s0 = peg$currPos;
      s1 = [];
      s2 = peg$parsetagPair();
      while (s2 !== peg$FAILED) {
        s1.push(s2);
        s2 = peg$parsetagPair();
      }
      s2 = peg$parse_();
      s0 = peg$f1(s1);
      return s0;
    }
    function peg$parsetagPair() {
      var s0, s2, s4, s6, s7, s8, s10;
      peg$silentFails++;
      s0 = peg$currPos;
      peg$parse_();
      if (input.charCodeAt(peg$currPos) === 91) {
        s2 = peg$c0;
        peg$currPos++;
      } else {
        s2 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e1);
        }
      }
      if (s2 !== peg$FAILED) {
        peg$parse_();
        s4 = peg$parsetagName();
        if (s4 !== peg$FAILED) {
          peg$parse_();
          if (input.charCodeAt(peg$currPos) === 34) {
            s6 = peg$c1;
            peg$currPos++;
          } else {
            s6 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e2);
            }
          }
          if (s6 !== peg$FAILED) {
            s7 = peg$parsetagValue();
            if (input.charCodeAt(peg$currPos) === 34) {
              s8 = peg$c1;
              peg$currPos++;
            } else {
              s8 = peg$FAILED;
              if (peg$silentFails === 0) {
                peg$fail(peg$e2);
              }
            }
            if (s8 !== peg$FAILED) {
              peg$parse_();
              if (input.charCodeAt(peg$currPos) === 93) {
                s10 = peg$c2;
                peg$currPos++;
              } else {
                s10 = peg$FAILED;
                if (peg$silentFails === 0) {
                  peg$fail(peg$e3);
                }
              }
              if (s10 !== peg$FAILED) {
                s0 = peg$f2(s4, s7);
              } else {
                peg$currPos = s0;
                s0 = peg$FAILED;
              }
            } else {
              peg$currPos = s0;
              s0 = peg$FAILED;
            }
          } else {
            peg$currPos = s0;
            s0 = peg$FAILED;
          }
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
      peg$silentFails--;
      if (s0 === peg$FAILED) {
        if (peg$silentFails === 0) {
          peg$fail(peg$e0);
        }
      }
      return s0;
    }
    function peg$parsetagName() {
      var s0, s1, s2;
      peg$silentFails++;
      s0 = peg$currPos;
      s1 = [];
      s2 = input.charAt(peg$currPos);
      if (peg$r0.test(s2)) {
        peg$currPos++;
      } else {
        s2 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e5);
        }
      }
      if (s2 !== peg$FAILED) {
        while (s2 !== peg$FAILED) {
          s1.push(s2);
          s2 = input.charAt(peg$currPos);
          if (peg$r0.test(s2)) {
            peg$currPos++;
          } else {
            s2 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e5);
            }
          }
        }
      } else {
        s1 = peg$FAILED;
      }
      if (s1 !== peg$FAILED) {
        s0 = input.substring(s0, peg$currPos);
      } else {
        s0 = s1;
      }
      peg$silentFails--;
      if (s0 === peg$FAILED) {
        s1 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e4);
        }
      }
      return s0;
    }
    function peg$parsetagValue() {
      var s0, s1, s2;
      peg$silentFails++;
      s0 = peg$currPos;
      s1 = [];
      s2 = input.charAt(peg$currPos);
      if (peg$r1.test(s2)) {
        peg$currPos++;
      } else {
        s2 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e7);
        }
      }
      while (s2 !== peg$FAILED) {
        s1.push(s2);
        s2 = input.charAt(peg$currPos);
        if (peg$r1.test(s2)) {
          peg$currPos++;
        } else {
          s2 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e7);
          }
        }
      }
      s0 = input.substring(s0, peg$currPos);
      peg$silentFails--;
      s1 = peg$FAILED;
      if (peg$silentFails === 0) {
        peg$fail(peg$e6);
      }
      return s0;
    }
    function peg$parsemoveTextSection() {
      var s0, s1, s3;
      s0 = peg$currPos;
      s1 = peg$parseline();
      peg$parse_();
      s3 = peg$parsegameTerminationMarker();
      if (s3 === peg$FAILED) {
        s3 = null;
      }
      peg$parse_();
      s0 = peg$f3(s1, s3);
      return s0;
    }
    function peg$parseline() {
      var s0, s1, s2, s3;
      s0 = peg$currPos;
      s1 = peg$parsecomment();
      if (s1 === peg$FAILED) {
        s1 = null;
      }
      s2 = [];
      s3 = peg$parsemove();
      while (s3 !== peg$FAILED) {
        s2.push(s3);
        s3 = peg$parsemove();
      }
      s0 = peg$f4(s1, s2);
      return s0;
    }
    function peg$parsemove() {
      var s0, s4, s5, s6, s7, s8, s9, s10;
      s0 = peg$currPos;
      peg$parse_();
      peg$parsemoveNumber();
      peg$parse_();
      s4 = peg$parsesan();
      if (s4 !== peg$FAILED) {
        s5 = peg$parsesuffixAnnotation();
        if (s5 === peg$FAILED) {
          s5 = null;
        }
        s6 = [];
        s7 = peg$parsenag();
        while (s7 !== peg$FAILED) {
          s6.push(s7);
          s7 = peg$parsenag();
        }
        s7 = peg$parse_();
        s8 = peg$parsecomment();
        if (s8 === peg$FAILED) {
          s8 = null;
        }
        s9 = [];
        s10 = peg$parsevariation();
        while (s10 !== peg$FAILED) {
          s9.push(s10);
          s10 = peg$parsevariation();
        }
        s0 = peg$f5(s4, s5, s6, s8, s9);
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
      return s0;
    }
    function peg$parsemoveNumber() {
      var s0, s1, s2, s3, s4, s5;
      peg$silentFails++;
      s0 = peg$currPos;
      s1 = [];
      s2 = input.charAt(peg$currPos);
      if (peg$r2.test(s2)) {
        peg$currPos++;
      } else {
        s2 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e9);
        }
      }
      while (s2 !== peg$FAILED) {
        s1.push(s2);
        s2 = input.charAt(peg$currPos);
        if (peg$r2.test(s2)) {
          peg$currPos++;
        } else {
          s2 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e9);
          }
        }
      }
      if (input.charCodeAt(peg$currPos) === 46) {
        s2 = peg$c3;
        peg$currPos++;
      } else {
        s2 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e10);
        }
      }
      if (s2 !== peg$FAILED) {
        s3 = peg$parse_();
        s4 = [];
        s5 = input.charAt(peg$currPos);
        if (peg$r3.test(s5)) {
          peg$currPos++;
        } else {
          s5 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e11);
          }
        }
        while (s5 !== peg$FAILED) {
          s4.push(s5);
          s5 = input.charAt(peg$currPos);
          if (peg$r3.test(s5)) {
            peg$currPos++;
          } else {
            s5 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e11);
            }
          }
        }
        s1 = [s1, s2, s3, s4];
        s0 = s1;
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
      peg$silentFails--;
      if (s0 === peg$FAILED) {
        s1 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e8);
        }
      }
      return s0;
    }
    function peg$parsesan() {
      var s0, s1, s2, s3, s4, s5;
      peg$silentFails++;
      s0 = peg$currPos;
      s1 = peg$currPos;
      if (input.substr(peg$currPos, 5) === peg$c4) {
        s2 = peg$c4;
        peg$currPos += 5;
      } else {
        s2 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e13);
        }
      }
      if (s2 === peg$FAILED) {
        if (input.substr(peg$currPos, 3) === peg$c5) {
          s2 = peg$c5;
          peg$currPos += 3;
        } else {
          s2 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e14);
          }
        }
        if (s2 === peg$FAILED) {
          if (input.substr(peg$currPos, 5) === peg$c6) {
            s2 = peg$c6;
            peg$currPos += 5;
          } else {
            s2 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e15);
            }
          }
          if (s2 === peg$FAILED) {
            if (input.substr(peg$currPos, 3) === peg$c7) {
              s2 = peg$c7;
              peg$currPos += 3;
            } else {
              s2 = peg$FAILED;
              if (peg$silentFails === 0) {
                peg$fail(peg$e16);
              }
            }
            if (s2 === peg$FAILED) {
              s2 = peg$currPos;
              s3 = input.charAt(peg$currPos);
              if (peg$r0.test(s3)) {
                peg$currPos++;
              } else {
                s3 = peg$FAILED;
                if (peg$silentFails === 0) {
                  peg$fail(peg$e5);
                }
              }
              if (s3 !== peg$FAILED) {
                s4 = [];
                s5 = input.charAt(peg$currPos);
                if (peg$r4.test(s5)) {
                  peg$currPos++;
                } else {
                  s5 = peg$FAILED;
                  if (peg$silentFails === 0) {
                    peg$fail(peg$e17);
                  }
                }
                if (s5 !== peg$FAILED) {
                  while (s5 !== peg$FAILED) {
                    s4.push(s5);
                    s5 = input.charAt(peg$currPos);
                    if (peg$r4.test(s5)) {
                      peg$currPos++;
                    } else {
                      s5 = peg$FAILED;
                      if (peg$silentFails === 0) {
                        peg$fail(peg$e17);
                      }
                    }
                  }
                } else {
                  s4 = peg$FAILED;
                }
                if (s4 !== peg$FAILED) {
                  s3 = [s3, s4];
                  s2 = s3;
                } else {
                  peg$currPos = s2;
                  s2 = peg$FAILED;
                }
              } else {
                peg$currPos = s2;
                s2 = peg$FAILED;
              }
            }
          }
        }
      }
      if (s2 !== peg$FAILED) {
        s3 = input.charAt(peg$currPos);
        if (peg$r5.test(s3)) {
          peg$currPos++;
        } else {
          s3 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e18);
          }
        }
        if (s3 === peg$FAILED) {
          s3 = null;
        }
        s2 = [s2, s3];
        s1 = s2;
      } else {
        peg$currPos = s1;
        s1 = peg$FAILED;
      }
      if (s1 !== peg$FAILED) {
        s0 = input.substring(s0, peg$currPos);
      } else {
        s0 = s1;
      }
      peg$silentFails--;
      if (s0 === peg$FAILED) {
        s1 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e12);
        }
      }
      return s0;
    }
    function peg$parsesuffixAnnotation() {
      var s0, s1, s2;
      peg$silentFails++;
      s0 = peg$currPos;
      s1 = [];
      s2 = input.charAt(peg$currPos);
      if (peg$r6.test(s2)) {
        peg$currPos++;
      } else {
        s2 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e20);
        }
      }
      while (s2 !== peg$FAILED) {
        s1.push(s2);
        if (s1.length >= 2) {
          s2 = peg$FAILED;
        } else {
          s2 = input.charAt(peg$currPos);
          if (peg$r6.test(s2)) {
            peg$currPos++;
          } else {
            s2 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e20);
            }
          }
        }
      }
      if (s1.length < 1) {
        peg$currPos = s0;
        s0 = peg$FAILED;
      } else {
        s0 = s1;
      }
      peg$silentFails--;
      if (s0 === peg$FAILED) {
        s1 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e19);
        }
      }
      return s0;
    }
    function peg$parsenag() {
      var s0, s2, s3, s4, s5;
      peg$silentFails++;
      s0 = peg$currPos;
      peg$parse_();
      if (input.charCodeAt(peg$currPos) === 36) {
        s2 = peg$c8;
        peg$currPos++;
      } else {
        s2 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e22);
        }
      }
      if (s2 !== peg$FAILED) {
        s3 = peg$currPos;
        s4 = [];
        s5 = input.charAt(peg$currPos);
        if (peg$r2.test(s5)) {
          peg$currPos++;
        } else {
          s5 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e9);
          }
        }
        if (s5 !== peg$FAILED) {
          while (s5 !== peg$FAILED) {
            s4.push(s5);
            s5 = input.charAt(peg$currPos);
            if (peg$r2.test(s5)) {
              peg$currPos++;
            } else {
              s5 = peg$FAILED;
              if (peg$silentFails === 0) {
                peg$fail(peg$e9);
              }
            }
          }
        } else {
          s4 = peg$FAILED;
        }
        if (s4 !== peg$FAILED) {
          s3 = input.substring(s3, peg$currPos);
        } else {
          s3 = s4;
        }
        if (s3 !== peg$FAILED) {
          s0 = peg$f6(s3);
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
      peg$silentFails--;
      if (s0 === peg$FAILED) {
        if (peg$silentFails === 0) {
          peg$fail(peg$e21);
        }
      }
      return s0;
    }
    function peg$parsecomment() {
      var s0;
      s0 = peg$parsebraceComment();
      if (s0 === peg$FAILED) {
        s0 = peg$parserestOfLineComment();
      }
      return s0;
    }
    function peg$parsebraceComment() {
      var s0, s1, s2, s3, s4;
      peg$silentFails++;
      s0 = peg$currPos;
      if (input.charCodeAt(peg$currPos) === 123) {
        s1 = peg$c9;
        peg$currPos++;
      } else {
        s1 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e24);
        }
      }
      if (s1 !== peg$FAILED) {
        s2 = peg$currPos;
        s3 = [];
        s4 = input.charAt(peg$currPos);
        if (peg$r7.test(s4)) {
          peg$currPos++;
        } else {
          s4 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e25);
          }
        }
        while (s4 !== peg$FAILED) {
          s3.push(s4);
          s4 = input.charAt(peg$currPos);
          if (peg$r7.test(s4)) {
            peg$currPos++;
          } else {
            s4 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e25);
            }
          }
        }
        s2 = input.substring(s2, peg$currPos);
        if (input.charCodeAt(peg$currPos) === 125) {
          s3 = peg$c10;
          peg$currPos++;
        } else {
          s3 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e26);
          }
        }
        if (s3 !== peg$FAILED) {
          s0 = peg$f7(s2);
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
      peg$silentFails--;
      if (s0 === peg$FAILED) {
        s1 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e23);
        }
      }
      return s0;
    }
    function peg$parserestOfLineComment() {
      var s0, s1, s2, s3, s4;
      peg$silentFails++;
      s0 = peg$currPos;
      if (input.charCodeAt(peg$currPos) === 59) {
        s1 = peg$c11;
        peg$currPos++;
      } else {
        s1 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e28);
        }
      }
      if (s1 !== peg$FAILED) {
        s2 = peg$currPos;
        s3 = [];
        s4 = input.charAt(peg$currPos);
        if (peg$r8.test(s4)) {
          peg$currPos++;
        } else {
          s4 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e29);
          }
        }
        while (s4 !== peg$FAILED) {
          s3.push(s4);
          s4 = input.charAt(peg$currPos);
          if (peg$r8.test(s4)) {
            peg$currPos++;
          } else {
            s4 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e29);
            }
          }
        }
        s2 = input.substring(s2, peg$currPos);
        s0 = peg$f8(s2);
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
      peg$silentFails--;
      if (s0 === peg$FAILED) {
        s1 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e27);
        }
      }
      return s0;
    }
    function peg$parsevariation() {
      var s0, s2, s3, s5;
      peg$silentFails++;
      s0 = peg$currPos;
      peg$parse_();
      if (input.charCodeAt(peg$currPos) === 40) {
        s2 = peg$c12;
        peg$currPos++;
      } else {
        s2 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e31);
        }
      }
      if (s2 !== peg$FAILED) {
        s3 = peg$parseline();
        if (s3 !== peg$FAILED) {
          peg$parse_();
          if (input.charCodeAt(peg$currPos) === 41) {
            s5 = peg$c13;
            peg$currPos++;
          } else {
            s5 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e32);
            }
          }
          if (s5 !== peg$FAILED) {
            s0 = peg$f9(s3);
          } else {
            peg$currPos = s0;
            s0 = peg$FAILED;
          }
        } else {
          peg$currPos = s0;
          s0 = peg$FAILED;
        }
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
      peg$silentFails--;
      if (s0 === peg$FAILED) {
        if (peg$silentFails === 0) {
          peg$fail(peg$e30);
        }
      }
      return s0;
    }
    function peg$parsegameTerminationMarker() {
      var s0, s1, s3;
      peg$silentFails++;
      s0 = peg$currPos;
      if (input.substr(peg$currPos, 3) === peg$c14) {
        s1 = peg$c14;
        peg$currPos += 3;
      } else {
        s1 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e34);
        }
      }
      if (s1 === peg$FAILED) {
        if (input.substr(peg$currPos, 3) === peg$c15) {
          s1 = peg$c15;
          peg$currPos += 3;
        } else {
          s1 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e35);
          }
        }
        if (s1 === peg$FAILED) {
          if (input.substr(peg$currPos, 7) === peg$c16) {
            s1 = peg$c16;
            peg$currPos += 7;
          } else {
            s1 = peg$FAILED;
            if (peg$silentFails === 0) {
              peg$fail(peg$e36);
            }
          }
          if (s1 === peg$FAILED) {
            if (input.charCodeAt(peg$currPos) === 42) {
              s1 = peg$c17;
              peg$currPos++;
            } else {
              s1 = peg$FAILED;
              if (peg$silentFails === 0) {
                peg$fail(peg$e37);
              }
            }
          }
        }
      }
      if (s1 !== peg$FAILED) {
        peg$parse_();
        s3 = peg$parsecomment();
        if (s3 === peg$FAILED) {
          s3 = null;
        }
        s0 = peg$f10(s1, s3);
      } else {
        peg$currPos = s0;
        s0 = peg$FAILED;
      }
      peg$silentFails--;
      if (s0 === peg$FAILED) {
        s1 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e33);
        }
      }
      return s0;
    }
    function peg$parse_() {
      var s0, s1;
      peg$silentFails++;
      s0 = [];
      s1 = input.charAt(peg$currPos);
      if (peg$r9.test(s1)) {
        peg$currPos++;
      } else {
        s1 = peg$FAILED;
        if (peg$silentFails === 0) {
          peg$fail(peg$e39);
        }
      }
      while (s1 !== peg$FAILED) {
        s0.push(s1);
        s1 = input.charAt(peg$currPos);
        if (peg$r9.test(s1)) {
          peg$currPos++;
        } else {
          s1 = peg$FAILED;
          if (peg$silentFails === 0) {
            peg$fail(peg$e39);
          }
        }
      }
      peg$silentFails--;
      s1 = peg$FAILED;
      if (peg$silentFails === 0) {
        peg$fail(peg$e38);
      }
      return s0;
    }
    peg$result = peg$startRuleFunction();
    if (options.peg$library) {
      return (
        /** @type {any} */
        {
          peg$result,
          peg$currPos,
          peg$FAILED,
          peg$maxFailExpected,
          peg$maxFailPos
        }
      );
    }
    if (peg$result !== peg$FAILED && peg$currPos === input.length) {
      return peg$result;
    } else {
      if (peg$result !== peg$FAILED && peg$currPos < input.length) {
        peg$fail(peg$endExpectation());
      }
      throw peg$buildStructuredError(
        peg$maxFailExpected,
        peg$maxFailPos < input.length ? input.charAt(peg$maxFailPos) : null,
        peg$maxFailPos < input.length ? peg$computeLocation(peg$maxFailPos, peg$maxFailPos + 1) : peg$computeLocation(peg$maxFailPos, peg$maxFailPos)
      );
    }
  }
  var MASK64 = 0xffffffffffffffffn;
  function rotl(x, k) {
    return (x << k | x >> 64n - k) & 0xffffffffffffffffn;
  }
  function wrappingMul(x, y) {
    return x * y & MASK64;
  }
  function xoroshiro128(state2) {
    return function() {
      let s0 = BigInt(state2 & MASK64);
      let s1 = BigInt(state2 >> 64n & MASK64);
      const result2 = wrappingMul(rotl(wrappingMul(s0, 5n), 7n), 9n);
      s1 ^= s0;
      s0 = (rotl(s0, 24n) ^ s1 ^ s1 << 16n) & MASK64;
      s1 = rotl(s1, 37n);
      state2 = s1 << 64n | s0;
      return result2;
    };
  }
  var rand = xoroshiro128(0xa187eb39cdcaed8f31c4b365b102e01en);
  var PIECE_KEYS = Array.from({ length: 2 }, () => Array.from({ length: 6 }, () => Array.from({ length: 128 }, () => rand())));
  var EP_KEYS = Array.from({ length: 8 }, () => rand());
  var CASTLING_KEYS = Array.from({ length: 16 }, () => rand());
  var SIDE_KEY = rand();
  var WHITE = "w";
  var BLACK = "b";
  var PAWN = "p";
  var KNIGHT = "n";
  var BISHOP = "b";
  var ROOK = "r";
  var QUEEN = "q";
  var KING = "k";
  var DEFAULT_POSITION = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
  var Move = class {
    color;
    from;
    to;
    piece;
    captured;
    promotion;
    /**
     * @deprecated This field is deprecated and will be removed in version 2.0.0.
     * Please use move descriptor functions instead: `isCapture`, `isPromotion`,
     * `isEnPassant`, `isKingsideCastle`, `isQueensideCastle`, `isCastle`, and
     * `isBigPawn`
     */
    flags;
    san;
    lan;
    before;
    after;
    constructor(chess, internal) {
      const { color: color2, piece, from, to, flags, captured, promotion } = internal;
      const fromAlgebraic = algebraic(from);
      const toAlgebraic = algebraic(to);
      this.color = color2;
      this.piece = piece;
      this.from = fromAlgebraic;
      this.to = toAlgebraic;
      this.san = chess["_moveToSan"](internal, chess["_moves"]({ legal: true }));
      this.lan = fromAlgebraic + toAlgebraic;
      this.before = chess.fen();
      chess["_makeMove"](internal);
      this.after = chess.fen();
      chess["_undoMove"]();
      this.flags = "";
      for (const flag in BITS) {
        if (BITS[flag] & flags) {
          this.flags += FLAGS[flag];
        }
      }
      if (captured) {
        this.captured = captured;
      }
      if (promotion) {
        this.promotion = promotion;
        this.lan += promotion;
      }
    }
    isCapture() {
      return this.flags.indexOf(FLAGS["CAPTURE"]) > -1;
    }
    isPromotion() {
      return this.flags.indexOf(FLAGS["PROMOTION"]) > -1;
    }
    isEnPassant() {
      return this.flags.indexOf(FLAGS["EP_CAPTURE"]) > -1;
    }
    isKingsideCastle() {
      return this.flags.indexOf(FLAGS["KSIDE_CASTLE"]) > -1;
    }
    isQueensideCastle() {
      return this.flags.indexOf(FLAGS["QSIDE_CASTLE"]) > -1;
    }
    isBigPawn() {
      return this.flags.indexOf(FLAGS["BIG_PAWN"]) > -1;
    }
  };
  var EMPTY = -1;
  var FLAGS = {
    NORMAL: "n",
    CAPTURE: "c",
    BIG_PAWN: "b",
    EP_CAPTURE: "e",
    PROMOTION: "p",
    KSIDE_CASTLE: "k",
    QSIDE_CASTLE: "q",
    NULL_MOVE: "-"
  };
  var BITS = {
    NORMAL: 1,
    CAPTURE: 2,
    BIG_PAWN: 4,
    EP_CAPTURE: 8,
    PROMOTION: 16,
    KSIDE_CASTLE: 32,
    QSIDE_CASTLE: 64,
    NULL_MOVE: 128
  };
  var SEVEN_TAG_ROSTER = {
    Event: "?",
    Site: "?",
    Date: "????.??.??",
    Round: "?",
    White: "?",
    Black: "?",
    Result: "*"
  };
  var SUPLEMENTAL_TAGS = {
    WhiteTitle: null,
    BlackTitle: null,
    WhiteElo: null,
    BlackElo: null,
    WhiteUSCF: null,
    BlackUSCF: null,
    WhiteNA: null,
    BlackNA: null,
    WhiteType: null,
    BlackType: null,
    EventDate: null,
    EventSponsor: null,
    Section: null,
    Stage: null,
    Board: null,
    Opening: null,
    Variation: null,
    SubVariation: null,
    ECO: null,
    NIC: null,
    Time: null,
    UTCTime: null,
    UTCDate: null,
    TimeControl: null,
    SetUp: null,
    FEN: null,
    Termination: null,
    Annotator: null,
    Mode: null,
    PlyCount: null
  };
  var HEADER_TEMPLATE = {
    ...SEVEN_TAG_ROSTER,
    ...SUPLEMENTAL_TAGS
  };
  var Ox88 = {
    a8: 0,
    b8: 1,
    c8: 2,
    d8: 3,
    e8: 4,
    f8: 5,
    g8: 6,
    h8: 7,
    a7: 16,
    b7: 17,
    c7: 18,
    d7: 19,
    e7: 20,
    f7: 21,
    g7: 22,
    h7: 23,
    a6: 32,
    b6: 33,
    c6: 34,
    d6: 35,
    e6: 36,
    f6: 37,
    g6: 38,
    h6: 39,
    a5: 48,
    b5: 49,
    c5: 50,
    d5: 51,
    e5: 52,
    f5: 53,
    g5: 54,
    h5: 55,
    a4: 64,
    b4: 65,
    c4: 66,
    d4: 67,
    e4: 68,
    f4: 69,
    g4: 70,
    h4: 71,
    a3: 80,
    b3: 81,
    c3: 82,
    d3: 83,
    e3: 84,
    f3: 85,
    g3: 86,
    h3: 87,
    a2: 96,
    b2: 97,
    c2: 98,
    d2: 99,
    e2: 100,
    f2: 101,
    g2: 102,
    h2: 103,
    a1: 112,
    b1: 113,
    c1: 114,
    d1: 115,
    e1: 116,
    f1: 117,
    g1: 118,
    h1: 119
  };
  var PAWN_OFFSETS = {
    b: [16, 32, 17, 15],
    w: [-16, -32, -17, -15]
  };
  var PIECE_OFFSETS = {
    n: [-18, -33, -31, -14, 18, 33, 31, 14],
    b: [-17, -15, 17, 15],
    r: [-16, 1, 16, -1],
    q: [-17, -16, -15, 1, 17, 16, 15, -1],
    k: [-17, -16, -15, 1, 17, 16, 15, -1]
  };
  var ATTACKS = [
    20,
    0,
    0,
    0,
    0,
    0,
    0,
    24,
    0,
    0,
    0,
    0,
    0,
    0,
    20,
    0,
    0,
    20,
    0,
    0,
    0,
    0,
    0,
    24,
    0,
    0,
    0,
    0,
    0,
    20,
    0,
    0,
    0,
    0,
    20,
    0,
    0,
    0,
    0,
    24,
    0,
    0,
    0,
    0,
    20,
    0,
    0,
    0,
    0,
    0,
    0,
    20,
    0,
    0,
    0,
    24,
    0,
    0,
    0,
    20,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    20,
    0,
    0,
    24,
    0,
    0,
    20,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    20,
    2,
    24,
    2,
    20,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    2,
    53,
    56,
    53,
    2,
    0,
    0,
    0,
    0,
    0,
    0,
    24,
    24,
    24,
    24,
    24,
    24,
    56,
    0,
    56,
    24,
    24,
    24,
    24,
    24,
    24,
    0,
    0,
    0,
    0,
    0,
    0,
    2,
    53,
    56,
    53,
    2,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    20,
    2,
    24,
    2,
    20,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    20,
    0,
    0,
    24,
    0,
    0,
    20,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    20,
    0,
    0,
    0,
    24,
    0,
    0,
    0,
    20,
    0,
    0,
    0,
    0,
    0,
    0,
    20,
    0,
    0,
    0,
    0,
    24,
    0,
    0,
    0,
    0,
    20,
    0,
    0,
    0,
    0,
    20,
    0,
    0,
    0,
    0,
    0,
    24,
    0,
    0,
    0,
    0,
    0,
    20,
    0,
    0,
    20,
    0,
    0,
    0,
    0,
    0,
    0,
    24,
    0,
    0,
    0,
    0,
    0,
    0,
    20
  ];
  var RAYS = [
    17,
    0,
    0,
    0,
    0,
    0,
    0,
    16,
    0,
    0,
    0,
    0,
    0,
    0,
    15,
    0,
    0,
    17,
    0,
    0,
    0,
    0,
    0,
    16,
    0,
    0,
    0,
    0,
    0,
    15,
    0,
    0,
    0,
    0,
    17,
    0,
    0,
    0,
    0,
    16,
    0,
    0,
    0,
    0,
    15,
    0,
    0,
    0,
    0,
    0,
    0,
    17,
    0,
    0,
    0,
    16,
    0,
    0,
    0,
    15,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    17,
    0,
    0,
    16,
    0,
    0,
    15,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    17,
    0,
    16,
    0,
    15,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    17,
    16,
    15,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    1,
    1,
    1,
    1,
    1,
    1,
    1,
    0,
    -1,
    -1,
    -1,
    -1,
    -1,
    -1,
    -1,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    -15,
    -16,
    -17,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    -15,
    0,
    -16,
    0,
    -17,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    -15,
    0,
    0,
    -16,
    0,
    0,
    -17,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    0,
    -15,
    0,
    0,
    0,
    -16,
    0,
    0,
    0,
    -17,
    0,
    0,
    0,
    0,
    0,
    0,
    -15,
    0,
    0,
    0,
    0,
    -16,
    0,
    0,
    0,
    0,
    -17,
    0,
    0,
    0,
    0,
    -15,
    0,
    0,
    0,
    0,
    0,
    -16,
    0,
    0,
    0,
    0,
    0,
    -17,
    0,
    0,
    -15,
    0,
    0,
    0,
    0,
    0,
    0,
    -16,
    0,
    0,
    0,
    0,
    0,
    0,
    -17
  ];
  var PIECE_MASKS = { p: 1, n: 2, b: 4, r: 8, q: 16, k: 32 };
  var SYMBOLS = "pnbrqkPNBRQK";
  var PROMOTIONS = [KNIGHT, BISHOP, ROOK, QUEEN];
  var RANK_1 = 7;
  var RANK_2 = 6;
  var RANK_7 = 1;
  var RANK_8 = 0;
  var SIDES = {
    [KING]: BITS.KSIDE_CASTLE,
    [QUEEN]: BITS.QSIDE_CASTLE
  };
  var ROOKS = {
    w: [
      { square: Ox88.a1, flag: BITS.QSIDE_CASTLE },
      { square: Ox88.h1, flag: BITS.KSIDE_CASTLE }
    ],
    b: [
      { square: Ox88.a8, flag: BITS.QSIDE_CASTLE },
      { square: Ox88.h8, flag: BITS.KSIDE_CASTLE }
    ]
  };
  var SECOND_RANK = { b: RANK_7, w: RANK_2 };
  var SAN_NULLMOVE = "--";
  function rank(square) {
    return square >> 4;
  }
  function file(square) {
    return square & 15;
  }
  function isDigit(c) {
    return "0123456789".indexOf(c) !== -1;
  }
  function algebraic(square) {
    const f = file(square);
    const r = rank(square);
    return "abcdefgh".substring(f, f + 1) + "87654321".substring(r, r + 1);
  }
  function swapColor(color2) {
    return color2 === WHITE ? BLACK : WHITE;
  }
  function validateFen(fen) {
    const tokens = fen.split(/\s+/);
    if (tokens.length !== 6) {
      return {
        ok: false,
        error: "Invalid FEN: must contain six space-delimited fields"
      };
    }
    const moveNumber = parseInt(tokens[5], 10);
    if (isNaN(moveNumber) || moveNumber <= 0) {
      return {
        ok: false,
        error: "Invalid FEN: move number must be a positive integer"
      };
    }
    const halfMoves = parseInt(tokens[4], 10);
    if (isNaN(halfMoves) || halfMoves < 0) {
      return {
        ok: false,
        error: "Invalid FEN: half move counter number must be a non-negative integer"
      };
    }
    if (!/^(-|[abcdefgh][36])$/.test(tokens[3])) {
      return { ok: false, error: "Invalid FEN: en-passant square is invalid" };
    }
    if (/[^kKqQ-]/.test(tokens[2])) {
      return { ok: false, error: "Invalid FEN: castling availability is invalid" };
    }
    if (!/^(w|b)$/.test(tokens[1])) {
      return { ok: false, error: "Invalid FEN: side-to-move is invalid" };
    }
    const rows = tokens[0].split("/");
    if (rows.length !== 8) {
      return {
        ok: false,
        error: "Invalid FEN: piece data does not contain 8 '/'-delimited rows"
      };
    }
    for (let i = 0; i < rows.length; i++) {
      let sumFields = 0;
      let previousWasNumber = false;
      for (let k = 0; k < rows[i].length; k++) {
        if (isDigit(rows[i][k])) {
          if (previousWasNumber) {
            return {
              ok: false,
              error: "Invalid FEN: piece data is invalid (consecutive number)"
            };
          }
          sumFields += parseInt(rows[i][k], 10);
          previousWasNumber = true;
        } else {
          if (!/^[prnbqkPRNBQK]$/.test(rows[i][k])) {
            return {
              ok: false,
              error: "Invalid FEN: piece data is invalid (invalid piece)"
            };
          }
          sumFields += 1;
          previousWasNumber = false;
        }
      }
      if (sumFields !== 8) {
        return {
          ok: false,
          error: "Invalid FEN: piece data is invalid (too many squares in rank)"
        };
      }
    }
    if (tokens[3][1] == "3" && tokens[1] == "w" || tokens[3][1] == "6" && tokens[1] == "b") {
      return { ok: false, error: "Invalid FEN: illegal en-passant square" };
    }
    const kings = [
      { color: "white", regex: /K/g },
      { color: "black", regex: /k/g }
    ];
    for (const { color: color2, regex } of kings) {
      if (!regex.test(tokens[0])) {
        return { ok: false, error: `Invalid FEN: missing ${color2} king` };
      }
      if ((tokens[0].match(regex) || []).length > 1) {
        return { ok: false, error: `Invalid FEN: too many ${color2} kings` };
      }
    }
    if (Array.from(rows[0] + rows[7]).some((char) => char.toUpperCase() === "P")) {
      return {
        ok: false,
        error: "Invalid FEN: some pawns are on the edge rows"
      };
    }
    return { ok: true };
  }
  function getDisambiguator(move3, moves) {
    const from = move3.from;
    const to = move3.to;
    const piece = move3.piece;
    let ambiguities = 0;
    let sameRank = 0;
    let sameFile = 0;
    for (let i = 0, len = moves.length; i < len; i++) {
      const ambigFrom = moves[i].from;
      const ambigTo = moves[i].to;
      const ambigPiece = moves[i].piece;
      if (piece === ambigPiece && from !== ambigFrom && to === ambigTo) {
        ambiguities++;
        if (rank(from) === rank(ambigFrom)) {
          sameRank++;
        }
        if (file(from) === file(ambigFrom)) {
          sameFile++;
        }
      }
    }
    if (ambiguities > 0) {
      if (sameRank > 0 && sameFile > 0) {
        return algebraic(from);
      } else if (sameFile > 0) {
        return algebraic(from).charAt(1);
      } else {
        return algebraic(from).charAt(0);
      }
    }
    return "";
  }
  function addMove(moves, color2, from, to, piece, captured = void 0, flags = BITS.NORMAL) {
    const r = rank(to);
    if (piece === PAWN && (r === RANK_1 || r === RANK_8)) {
      for (let i = 0; i < PROMOTIONS.length; i++) {
        const promotion = PROMOTIONS[i];
        moves.push({
          color: color2,
          from,
          to,
          piece,
          captured,
          promotion,
          flags: flags | BITS.PROMOTION
        });
      }
    } else {
      moves.push({
        color: color2,
        from,
        to,
        piece,
        captured,
        flags
      });
    }
  }
  function inferPieceType(san) {
    let pieceType = san.charAt(0);
    if (pieceType >= "a" && pieceType <= "h") {
      const matches = san.match(/[a-h]\d.*[a-h]\d/);
      if (matches) {
        return void 0;
      }
      return PAWN;
    }
    pieceType = pieceType.toLowerCase();
    if (pieceType === "o") {
      return KING;
    }
    return pieceType;
  }
  function strippedSan(move3) {
    return move3.replace(/=/, "").replace(/[+#]?[?!]*$/, "");
  }
  var Chess = class {
    _board = new Array(128);
    _turn = WHITE;
    _header = {};
    _kings = { w: EMPTY, b: EMPTY };
    _epSquare = -1;
    _halfMoves = 0;
    _moveNumber = 0;
    _history = [];
    _comments = {};
    _castling = { w: 0, b: 0 };
    _hash = 0n;
    // tracks number of times a position has been seen for repetition checking
    _positionCount = /* @__PURE__ */ new Map();
    constructor(fen = DEFAULT_POSITION, { skipValidation = false } = {}) {
      this.load(fen, { skipValidation });
    }
    clear({ preserveHeaders = false } = {}) {
      this._board = new Array(128);
      this._kings = { w: EMPTY, b: EMPTY };
      this._turn = WHITE;
      this._castling = { w: 0, b: 0 };
      this._epSquare = EMPTY;
      this._halfMoves = 0;
      this._moveNumber = 1;
      this._history = [];
      this._comments = {};
      this._header = preserveHeaders ? this._header : { ...HEADER_TEMPLATE };
      this._hash = this._computeHash();
      this._positionCount = /* @__PURE__ */ new Map();
      this._header["SetUp"] = null;
      this._header["FEN"] = null;
    }
    load(fen, { skipValidation = false, preserveHeaders = false } = {}) {
      let tokens = fen.split(/\s+/);
      if (tokens.length >= 2 && tokens.length < 6) {
        const adjustments = ["-", "-", "0", "1"];
        fen = tokens.concat(adjustments.slice(-(6 - tokens.length))).join(" ");
      }
      tokens = fen.split(/\s+/);
      if (!skipValidation) {
        const { ok, error } = validateFen(fen);
        if (!ok) {
          throw new Error(error);
        }
      }
      const position = tokens[0];
      let square = 0;
      this.clear({ preserveHeaders });
      for (let i = 0; i < position.length; i++) {
        const piece = position.charAt(i);
        if (piece === "/") {
          square += 8;
        } else if (isDigit(piece)) {
          square += parseInt(piece, 10);
        } else {
          const color2 = piece < "a" ? WHITE : BLACK;
          this._put({ type: piece.toLowerCase(), color: color2 }, algebraic(square));
          square++;
        }
      }
      this._turn = tokens[1];
      if (tokens[2].indexOf("K") > -1) {
        this._castling.w |= BITS.KSIDE_CASTLE;
      }
      if (tokens[2].indexOf("Q") > -1) {
        this._castling.w |= BITS.QSIDE_CASTLE;
      }
      if (tokens[2].indexOf("k") > -1) {
        this._castling.b |= BITS.KSIDE_CASTLE;
      }
      if (tokens[2].indexOf("q") > -1) {
        this._castling.b |= BITS.QSIDE_CASTLE;
      }
      this._epSquare = tokens[3] === "-" ? EMPTY : Ox88[tokens[3]];
      this._halfMoves = parseInt(tokens[4], 10);
      this._moveNumber = parseInt(tokens[5], 10);
      this._hash = this._computeHash();
      this._updateSetup(fen);
      this._incPositionCount();
    }
    fen({ forceEnpassantSquare = false } = {}) {
      let empty = 0;
      let fen = "";
      for (let i = Ox88.a8; i <= Ox88.h1; i++) {
        if (this._board[i]) {
          if (empty > 0) {
            fen += empty;
            empty = 0;
          }
          const { color: color2, type: piece } = this._board[i];
          fen += color2 === WHITE ? piece.toUpperCase() : piece.toLowerCase();
        } else {
          empty++;
        }
        if (i + 1 & 136) {
          if (empty > 0) {
            fen += empty;
          }
          if (i !== Ox88.h1) {
            fen += "/";
          }
          empty = 0;
          i += 8;
        }
      }
      let castling = "";
      if (this._castling[WHITE] & BITS.KSIDE_CASTLE) {
        castling += "K";
      }
      if (this._castling[WHITE] & BITS.QSIDE_CASTLE) {
        castling += "Q";
      }
      if (this._castling[BLACK] & BITS.KSIDE_CASTLE) {
        castling += "k";
      }
      if (this._castling[BLACK] & BITS.QSIDE_CASTLE) {
        castling += "q";
      }
      castling = castling || "-";
      let epSquare = "-";
      if (this._epSquare !== EMPTY) {
        if (forceEnpassantSquare) {
          epSquare = algebraic(this._epSquare);
        } else {
          const bigPawnSquare = this._epSquare + (this._turn === WHITE ? 16 : -16);
          const squares = [bigPawnSquare + 1, bigPawnSquare - 1];
          for (const square of squares) {
            if (square & 136) {
              continue;
            }
            const color2 = this._turn;
            if (this._board[square]?.color === color2 && this._board[square]?.type === PAWN) {
              this._makeMove({
                color: color2,
                from: square,
                to: this._epSquare,
                piece: PAWN,
                captured: PAWN,
                flags: BITS.EP_CAPTURE
              });
              const isLegal = !this._isKingAttacked(color2);
              this._undoMove();
              if (isLegal) {
                epSquare = algebraic(this._epSquare);
                break;
              }
            }
          }
        }
      }
      return [
        fen,
        this._turn,
        castling,
        epSquare,
        this._halfMoves,
        this._moveNumber
      ].join(" ");
    }
    _pieceKey(i) {
      if (!this._board[i]) {
        return 0n;
      }
      const { color: color2, type } = this._board[i];
      const colorIndex = {
        w: 0,
        b: 1
      }[color2];
      const typeIndex = {
        p: 0,
        n: 1,
        b: 2,
        r: 3,
        q: 4,
        k: 5
      }[type];
      return PIECE_KEYS[colorIndex][typeIndex][i];
    }
    _epKey() {
      return this._epSquare === EMPTY ? 0n : EP_KEYS[this._epSquare & 7];
    }
    _castlingKey() {
      const index = this._castling.w >> 5 | this._castling.b >> 3;
      return CASTLING_KEYS[index];
    }
    _computeHash() {
      let hash2 = 0n;
      for (let i = Ox88.a8; i <= Ox88.h1; i++) {
        if (i & 136) {
          i += 7;
          continue;
        }
        if (this._board[i]) {
          hash2 ^= this._pieceKey(i);
        }
      }
      hash2 ^= this._epKey();
      hash2 ^= this._castlingKey();
      if (this._turn === "b") {
        hash2 ^= SIDE_KEY;
      }
      return hash2;
    }
    /*
     * Called when the initial board setup is changed with put() or remove().
     * modifies the SetUp and FEN properties of the header object. If the FEN
     * is equal to the default position, the SetUp and FEN are deleted the setup
     * is only updated if history.length is zero, ie moves haven't been made.
     */
    _updateSetup(fen) {
      if (this._history.length > 0)
        return;
      if (fen !== DEFAULT_POSITION) {
        this._header["SetUp"] = "1";
        this._header["FEN"] = fen;
      } else {
        this._header["SetUp"] = null;
        this._header["FEN"] = null;
      }
    }
    reset() {
      this.load(DEFAULT_POSITION);
    }
    get(square) {
      return this._board[Ox88[square]];
    }
    findPiece(piece) {
      const squares = [];
      for (let i = Ox88.a8; i <= Ox88.h1; i++) {
        if (i & 136) {
          i += 7;
          continue;
        }
        if (!this._board[i] || this._board[i]?.color !== piece.color) {
          continue;
        }
        if (this._board[i].color === piece.color && this._board[i].type === piece.type) {
          squares.push(algebraic(i));
        }
      }
      return squares;
    }
    put({ type, color: color2 }, square) {
      if (this._put({ type, color: color2 }, square)) {
        this._updateCastlingRights();
        this._updateEnPassantSquare();
        this._updateSetup(this.fen());
        return true;
      }
      return false;
    }
    _set(sq, piece) {
      this._hash ^= this._pieceKey(sq);
      this._board[sq] = piece;
      this._hash ^= this._pieceKey(sq);
    }
    _put({ type, color: color2 }, square) {
      if (SYMBOLS.indexOf(type.toLowerCase()) === -1) {
        return false;
      }
      if (!(square in Ox88)) {
        return false;
      }
      const sq = Ox88[square];
      if (type == KING && !(this._kings[color2] == EMPTY || this._kings[color2] == sq)) {
        return false;
      }
      const currentPieceOnSquare = this._board[sq];
      if (currentPieceOnSquare && currentPieceOnSquare.type === KING) {
        this._kings[currentPieceOnSquare.color] = EMPTY;
      }
      this._set(sq, { type, color: color2 });
      if (type === KING) {
        this._kings[color2] = sq;
      }
      return true;
    }
    _clear(sq) {
      this._hash ^= this._pieceKey(sq);
      delete this._board[sq];
    }
    remove(square) {
      const piece = this.get(square);
      this._clear(Ox88[square]);
      if (piece && piece.type === KING) {
        this._kings[piece.color] = EMPTY;
      }
      this._updateCastlingRights();
      this._updateEnPassantSquare();
      this._updateSetup(this.fen());
      return piece;
    }
    _updateCastlingRights() {
      this._hash ^= this._castlingKey();
      const whiteKingInPlace = this._board[Ox88.e1]?.type === KING && this._board[Ox88.e1]?.color === WHITE;
      const blackKingInPlace = this._board[Ox88.e8]?.type === KING && this._board[Ox88.e8]?.color === BLACK;
      if (!whiteKingInPlace || this._board[Ox88.a1]?.type !== ROOK || this._board[Ox88.a1]?.color !== WHITE) {
        this._castling.w &= -65;
      }
      if (!whiteKingInPlace || this._board[Ox88.h1]?.type !== ROOK || this._board[Ox88.h1]?.color !== WHITE) {
        this._castling.w &= -33;
      }
      if (!blackKingInPlace || this._board[Ox88.a8]?.type !== ROOK || this._board[Ox88.a8]?.color !== BLACK) {
        this._castling.b &= -65;
      }
      if (!blackKingInPlace || this._board[Ox88.h8]?.type !== ROOK || this._board[Ox88.h8]?.color !== BLACK) {
        this._castling.b &= -33;
      }
      this._hash ^= this._castlingKey();
    }
    _updateEnPassantSquare() {
      if (this._epSquare === EMPTY) {
        return;
      }
      const startSquare = this._epSquare + (this._turn === WHITE ? -16 : 16);
      const currentSquare = this._epSquare + (this._turn === WHITE ? 16 : -16);
      const attackers = [currentSquare + 1, currentSquare - 1];
      if (this._board[startSquare] !== null || this._board[this._epSquare] !== null || this._board[currentSquare]?.color !== swapColor(this._turn) || this._board[currentSquare]?.type !== PAWN) {
        this._hash ^= this._epKey();
        this._epSquare = EMPTY;
        return;
      }
      const canCapture = (square) => !(square & 136) && this._board[square]?.color === this._turn && this._board[square]?.type === PAWN;
      if (!attackers.some(canCapture)) {
        this._hash ^= this._epKey();
        this._epSquare = EMPTY;
      }
    }
    _attacked(color2, square, verbose) {
      const attackers = [];
      for (let i = Ox88.a8; i <= Ox88.h1; i++) {
        if (i & 136) {
          i += 7;
          continue;
        }
        if (this._board[i] === void 0 || this._board[i].color !== color2) {
          continue;
        }
        const piece = this._board[i];
        const difference = i - square;
        if (difference === 0) {
          continue;
        }
        const index = difference + 119;
        if (ATTACKS[index] & PIECE_MASKS[piece.type]) {
          if (piece.type === PAWN) {
            if (difference > 0 && piece.color === WHITE || difference <= 0 && piece.color === BLACK) {
              if (!verbose) {
                return true;
              } else {
                attackers.push(algebraic(i));
              }
            }
            continue;
          }
          if (piece.type === "n" || piece.type === "k") {
            if (!verbose) {
              return true;
            } else {
              attackers.push(algebraic(i));
              continue;
            }
          }
          const offset = RAYS[index];
          let j = i + offset;
          let blocked = false;
          while (j !== square) {
            if (this._board[j] != null) {
              blocked = true;
              break;
            }
            j += offset;
          }
          if (!blocked) {
            if (!verbose) {
              return true;
            } else {
              attackers.push(algebraic(i));
              continue;
            }
          }
        }
      }
      if (verbose) {
        return attackers;
      } else {
        return false;
      }
    }
    attackers(square, attackedBy) {
      if (!attackedBy) {
        return this._attacked(this._turn, Ox88[square], true);
      } else {
        return this._attacked(attackedBy, Ox88[square], true);
      }
    }
    _isKingAttacked(color2) {
      const square = this._kings[color2];
      return square === -1 ? false : this._attacked(swapColor(color2), square);
    }
    hash() {
      return this._hash.toString(16);
    }
    isAttacked(square, attackedBy) {
      return this._attacked(attackedBy, Ox88[square]);
    }
    isCheck() {
      return this._isKingAttacked(this._turn);
    }
    inCheck() {
      return this.isCheck();
    }
    isCheckmate() {
      return this.isCheck() && this._moves().length === 0;
    }
    isStalemate() {
      return !this.isCheck() && this._moves().length === 0;
    }
    isInsufficientMaterial() {
      const pieces = {
        b: 0,
        n: 0,
        r: 0,
        q: 0,
        k: 0,
        p: 0
      };
      const bishops = [];
      let numPieces = 0;
      let squareColor = 0;
      for (let i = Ox88.a8; i <= Ox88.h1; i++) {
        squareColor = (squareColor + 1) % 2;
        if (i & 136) {
          i += 7;
          continue;
        }
        const piece = this._board[i];
        if (piece) {
          pieces[piece.type] = piece.type in pieces ? pieces[piece.type] + 1 : 1;
          if (piece.type === BISHOP) {
            bishops.push(squareColor);
          }
          numPieces++;
        }
      }
      if (numPieces === 2) {
        return true;
      } else if (
        // k vs. kn .... or .... k vs. kb
        numPieces === 3 && (pieces[BISHOP] === 1 || pieces[KNIGHT] === 1)
      ) {
        return true;
      } else if (numPieces === pieces[BISHOP] + 2) {
        let sum = 0;
        const len = bishops.length;
        for (let i = 0; i < len; i++) {
          sum += bishops[i];
        }
        if (sum === 0 || sum === len) {
          return true;
        }
      }
      return false;
    }
    isThreefoldRepetition() {
      return this._getPositionCount(this._hash) >= 3;
    }
    isDrawByFiftyMoves() {
      return this._halfMoves >= 100;
    }
    isDraw() {
      return this.isDrawByFiftyMoves() || this.isStalemate() || this.isInsufficientMaterial() || this.isThreefoldRepetition();
    }
    isGameOver() {
      return this.isCheckmate() || this.isDraw();
    }
    moves({ verbose = false, square = void 0, piece = void 0 } = {}) {
      const moves = this._moves({ square, piece });
      if (verbose) {
        return moves.map((move3) => new Move(this, move3));
      } else {
        return moves.map((move3) => this._moveToSan(move3, moves));
      }
    }
    _moves({ legal = true, piece = void 0, square = void 0 } = {}) {
      const forSquare = square ? square.toLowerCase() : void 0;
      const forPiece = piece?.toLowerCase();
      const moves = [];
      const us = this._turn;
      const them = swapColor(us);
      let firstSquare = Ox88.a8;
      let lastSquare = Ox88.h1;
      let singleSquare = false;
      if (forSquare) {
        if (!(forSquare in Ox88)) {
          return [];
        } else {
          firstSquare = lastSquare = Ox88[forSquare];
          singleSquare = true;
        }
      }
      for (let from = firstSquare; from <= lastSquare; from++) {
        if (from & 136) {
          from += 7;
          continue;
        }
        if (!this._board[from] || this._board[from].color === them) {
          continue;
        }
        const { type } = this._board[from];
        let to;
        if (type === PAWN) {
          if (forPiece && forPiece !== type)
            continue;
          to = from + PAWN_OFFSETS[us][0];
          if (!this._board[to]) {
            addMove(moves, us, from, to, PAWN);
            to = from + PAWN_OFFSETS[us][1];
            if (SECOND_RANK[us] === rank(from) && !this._board[to]) {
              addMove(moves, us, from, to, PAWN, void 0, BITS.BIG_PAWN);
            }
          }
          for (let j = 2; j < 4; j++) {
            to = from + PAWN_OFFSETS[us][j];
            if (to & 136)
              continue;
            if (this._board[to]?.color === them) {
              addMove(moves, us, from, to, PAWN, this._board[to].type, BITS.CAPTURE);
            } else if (to === this._epSquare) {
              addMove(moves, us, from, to, PAWN, PAWN, BITS.EP_CAPTURE);
            }
          }
        } else {
          if (forPiece && forPiece !== type)
            continue;
          for (let j = 0, len = PIECE_OFFSETS[type].length; j < len; j++) {
            const offset = PIECE_OFFSETS[type][j];
            to = from;
            while (true) {
              to += offset;
              if (to & 136)
                break;
              if (!this._board[to]) {
                addMove(moves, us, from, to, type);
              } else {
                if (this._board[to].color === us)
                  break;
                addMove(moves, us, from, to, type, this._board[to].type, BITS.CAPTURE);
                break;
              }
              if (type === KNIGHT || type === KING)
                break;
            }
          }
        }
      }
      if (forPiece === void 0 || forPiece === KING) {
        if (!singleSquare || lastSquare === this._kings[us]) {
          if (this._castling[us] & BITS.KSIDE_CASTLE) {
            const castlingFrom = this._kings[us];
            const castlingTo = castlingFrom + 2;
            if (!this._board[castlingFrom + 1] && !this._board[castlingTo] && !this._attacked(them, this._kings[us]) && !this._attacked(them, castlingFrom + 1) && !this._attacked(them, castlingTo)) {
              addMove(moves, us, this._kings[us], castlingTo, KING, void 0, BITS.KSIDE_CASTLE);
            }
          }
          if (this._castling[us] & BITS.QSIDE_CASTLE) {
            const castlingFrom = this._kings[us];
            const castlingTo = castlingFrom - 2;
            if (!this._board[castlingFrom - 1] && !this._board[castlingFrom - 2] && !this._board[castlingFrom - 3] && !this._attacked(them, this._kings[us]) && !this._attacked(them, castlingFrom - 1) && !this._attacked(them, castlingTo)) {
              addMove(moves, us, this._kings[us], castlingTo, KING, void 0, BITS.QSIDE_CASTLE);
            }
          }
        }
      }
      if (!legal || this._kings[us] === -1) {
        return moves;
      }
      const legalMoves = [];
      for (let i = 0, len = moves.length; i < len; i++) {
        this._makeMove(moves[i]);
        if (!this._isKingAttacked(us)) {
          legalMoves.push(moves[i]);
        }
        this._undoMove();
      }
      return legalMoves;
    }
    move(move3, { strict = false } = {}) {
      let moveObj = null;
      if (typeof move3 === "string") {
        moveObj = this._moveFromSan(move3, strict);
      } else if (move3 === null) {
        moveObj = this._moveFromSan(SAN_NULLMOVE, strict);
      } else if (typeof move3 === "object") {
        const moves = this._moves();
        for (let i = 0, len = moves.length; i < len; i++) {
          if (move3.from === algebraic(moves[i].from) && move3.to === algebraic(moves[i].to) && (!("promotion" in moves[i]) || move3.promotion === moves[i].promotion)) {
            moveObj = moves[i];
            break;
          }
        }
      }
      if (!moveObj) {
        if (typeof move3 === "string") {
          throw new Error(`Invalid move: ${move3}`);
        } else {
          throw new Error(`Invalid move: ${JSON.stringify(move3)}`);
        }
      }
      if (this.isCheck() && moveObj.flags & BITS.NULL_MOVE) {
        throw new Error("Null move not allowed when in check");
      }
      const prettyMove = new Move(this, moveObj);
      this._makeMove(moveObj);
      this._incPositionCount();
      return prettyMove;
    }
    _push(move3) {
      this._history.push({
        move: move3,
        kings: { b: this._kings.b, w: this._kings.w },
        turn: this._turn,
        castling: { b: this._castling.b, w: this._castling.w },
        epSquare: this._epSquare,
        halfMoves: this._halfMoves,
        moveNumber: this._moveNumber
      });
    }
    _movePiece(from, to) {
      this._hash ^= this._pieceKey(from);
      this._board[to] = this._board[from];
      delete this._board[from];
      this._hash ^= this._pieceKey(to);
    }
    _makeMove(move3) {
      const us = this._turn;
      const them = swapColor(us);
      this._push(move3);
      if (move3.flags & BITS.NULL_MOVE) {
        if (us === BLACK) {
          this._moveNumber++;
        }
        this._halfMoves++;
        this._turn = them;
        this._epSquare = EMPTY;
        return;
      }
      this._hash ^= this._epKey();
      this._hash ^= this._castlingKey();
      if (move3.captured) {
        this._hash ^= this._pieceKey(move3.to);
      }
      this._movePiece(move3.from, move3.to);
      if (move3.flags & BITS.EP_CAPTURE) {
        if (this._turn === BLACK) {
          this._clear(move3.to - 16);
        } else {
          this._clear(move3.to + 16);
        }
      }
      if (move3.promotion) {
        this._clear(move3.to);
        this._set(move3.to, { type: move3.promotion, color: us });
      }
      if (this._board[move3.to].type === KING) {
        this._kings[us] = move3.to;
        if (move3.flags & BITS.KSIDE_CASTLE) {
          const castlingTo = move3.to - 1;
          const castlingFrom = move3.to + 1;
          this._movePiece(castlingFrom, castlingTo);
        } else if (move3.flags & BITS.QSIDE_CASTLE) {
          const castlingTo = move3.to + 1;
          const castlingFrom = move3.to - 2;
          this._movePiece(castlingFrom, castlingTo);
        }
        this._castling[us] = 0;
      }
      if (this._castling[us]) {
        for (let i = 0, len = ROOKS[us].length; i < len; i++) {
          if (move3.from === ROOKS[us][i].square && this._castling[us] & ROOKS[us][i].flag) {
            this._castling[us] ^= ROOKS[us][i].flag;
            break;
          }
        }
      }
      if (this._castling[them]) {
        for (let i = 0, len = ROOKS[them].length; i < len; i++) {
          if (move3.to === ROOKS[them][i].square && this._castling[them] & ROOKS[them][i].flag) {
            this._castling[them] ^= ROOKS[them][i].flag;
            break;
          }
        }
      }
      this._hash ^= this._castlingKey();
      if (move3.flags & BITS.BIG_PAWN) {
        let epSquare;
        if (us === BLACK) {
          epSquare = move3.to - 16;
        } else {
          epSquare = move3.to + 16;
        }
        if (!(move3.to - 1 & 136) && this._board[move3.to - 1]?.type === PAWN && this._board[move3.to - 1]?.color === them || !(move3.to + 1 & 136) && this._board[move3.to + 1]?.type === PAWN && this._board[move3.to + 1]?.color === them) {
          this._epSquare = epSquare;
          this._hash ^= this._epKey();
        } else {
          this._epSquare = EMPTY;
        }
      } else {
        this._epSquare = EMPTY;
      }
      if (move3.piece === PAWN) {
        this._halfMoves = 0;
      } else if (move3.flags & (BITS.CAPTURE | BITS.EP_CAPTURE)) {
        this._halfMoves = 0;
      } else {
        this._halfMoves++;
      }
      if (us === BLACK) {
        this._moveNumber++;
      }
      this._turn = them;
      this._hash ^= SIDE_KEY;
    }
    undo() {
      const hash2 = this._hash;
      const move3 = this._undoMove();
      if (move3) {
        const prettyMove = new Move(this, move3);
        this._decPositionCount(hash2);
        return prettyMove;
      }
      return null;
    }
    _undoMove() {
      const old = this._history.pop();
      if (old === void 0) {
        return null;
      }
      this._hash ^= this._epKey();
      this._hash ^= this._castlingKey();
      const move3 = old.move;
      this._kings = old.kings;
      this._turn = old.turn;
      this._castling = old.castling;
      this._epSquare = old.epSquare;
      this._halfMoves = old.halfMoves;
      this._moveNumber = old.moveNumber;
      this._hash ^= this._epKey();
      this._hash ^= this._castlingKey();
      this._hash ^= SIDE_KEY;
      const us = this._turn;
      const them = swapColor(us);
      if (move3.flags & BITS.NULL_MOVE) {
        return move3;
      }
      this._movePiece(move3.to, move3.from);
      if (move3.piece) {
        this._clear(move3.from);
        this._set(move3.from, { type: move3.piece, color: us });
      }
      if (move3.captured) {
        if (move3.flags & BITS.EP_CAPTURE) {
          let index;
          if (us === BLACK) {
            index = move3.to - 16;
          } else {
            index = move3.to + 16;
          }
          this._set(index, { type: PAWN, color: them });
        } else {
          this._set(move3.to, { type: move3.captured, color: them });
        }
      }
      if (move3.flags & (BITS.KSIDE_CASTLE | BITS.QSIDE_CASTLE)) {
        let castlingTo, castlingFrom;
        if (move3.flags & BITS.KSIDE_CASTLE) {
          castlingTo = move3.to + 1;
          castlingFrom = move3.to - 1;
        } else {
          castlingTo = move3.to - 2;
          castlingFrom = move3.to + 1;
        }
        this._movePiece(castlingFrom, castlingTo);
      }
      return move3;
    }
    pgn({ newline = "\n", maxWidth = 0 } = {}) {
      const result2 = [];
      let headerExists = false;
      for (const i in this._header) {
        const headerTag = this._header[i];
        if (headerTag)
          result2.push(`[${i} "${this._header[i]}"]` + newline);
        headerExists = true;
      }
      if (headerExists && this._history.length) {
        result2.push(newline);
      }
      const appendComment = (moveString2) => {
        const comment = this._comments[this.fen()];
        if (typeof comment !== "undefined") {
          const delimiter = moveString2.length > 0 ? " " : "";
          moveString2 = `${moveString2}${delimiter}{${comment}}`;
        }
        return moveString2;
      };
      const reversedHistory = [];
      while (this._history.length > 0) {
        reversedHistory.push(this._undoMove());
      }
      const moves = [];
      let moveString = "";
      if (reversedHistory.length === 0) {
        moves.push(appendComment(""));
      }
      while (reversedHistory.length > 0) {
        moveString = appendComment(moveString);
        const move3 = reversedHistory.pop();
        if (!move3) {
          break;
        }
        if (!this._history.length && move3.color === "b") {
          const prefix = `${this._moveNumber}. ...`;
          moveString = moveString ? `${moveString} ${prefix}` : prefix;
        } else if (move3.color === "w") {
          if (moveString.length) {
            moves.push(moveString);
          }
          moveString = this._moveNumber + ".";
        }
        moveString = moveString + " " + this._moveToSan(move3, this._moves({ legal: true }));
        this._makeMove(move3);
      }
      if (moveString.length) {
        moves.push(appendComment(moveString));
      }
      moves.push(this._header.Result || "*");
      if (maxWidth === 0) {
        return result2.join("") + moves.join(" ");
      }
      const strip = function() {
        if (result2.length > 0 && result2[result2.length - 1] === " ") {
          result2.pop();
          return true;
        }
        return false;
      };
      const wrapComment = function(width, move3) {
        for (const token of move3.split(" ")) {
          if (!token) {
            continue;
          }
          if (width + token.length > maxWidth) {
            while (strip()) {
              width--;
            }
            result2.push(newline);
            width = 0;
          }
          result2.push(token);
          width += token.length;
          result2.push(" ");
          width++;
        }
        if (strip()) {
          width--;
        }
        return width;
      };
      let currentWidth = 0;
      for (let i = 0; i < moves.length; i++) {
        if (currentWidth + moves[i].length > maxWidth) {
          if (moves[i].includes("{")) {
            currentWidth = wrapComment(currentWidth, moves[i]);
            continue;
          }
        }
        if (currentWidth + moves[i].length > maxWidth && i !== 0) {
          if (result2[result2.length - 1] === " ") {
            result2.pop();
          }
          result2.push(newline);
          currentWidth = 0;
        } else if (i !== 0) {
          result2.push(" ");
          currentWidth++;
        }
        result2.push(moves[i]);
        currentWidth += moves[i].length;
      }
      return result2.join("");
    }
    /**
     * @deprecated Use `setHeader` and `getHeaders` instead. This method will return null header tags (which is not what you want)
     */
    header(...args) {
      for (let i = 0; i < args.length; i += 2) {
        if (typeof args[i] === "string" && typeof args[i + 1] === "string") {
          this._header[args[i]] = args[i + 1];
        }
      }
      return this._header;
    }
    // TODO: value validation per spec
    setHeader(key, value) {
      this._header[key] = value ?? SEVEN_TAG_ROSTER[key] ?? null;
      return this.getHeaders();
    }
    removeHeader(key) {
      if (key in this._header) {
        this._header[key] = SEVEN_TAG_ROSTER[key] || null;
        return true;
      }
      return false;
    }
    // return only non-null headers (omit placemarker nulls)
    getHeaders() {
      const nonNullHeaders = {};
      for (const [key, value] of Object.entries(this._header)) {
        if (value !== null) {
          nonNullHeaders[key] = value;
        }
      }
      return nonNullHeaders;
    }
    loadPgn(pgn2, { strict = false, newlineChar = "\r?\n" } = {}) {
      if (newlineChar !== "\r?\n") {
        pgn2 = pgn2.replace(new RegExp(newlineChar, "g"), "\n");
      }
      const parsedPgn = peg$parse(pgn2);
      this.reset();
      const headers = parsedPgn.headers;
      let fen = "";
      for (const key in headers) {
        if (key.toLowerCase() === "fen") {
          fen = headers[key];
        }
        this.header(key, headers[key]);
      }
      if (!strict) {
        if (fen) {
          this.load(fen, { preserveHeaders: true });
        }
      } else {
        if (headers["SetUp"] === "1") {
          if (!("FEN" in headers)) {
            throw new Error("Invalid PGN: FEN tag must be supplied with SetUp tag");
          }
          this.load(headers["FEN"], { preserveHeaders: true });
        }
      }
      let node2 = parsedPgn.root;
      while (node2) {
        if (node2.move) {
          const move3 = this._moveFromSan(node2.move, strict);
          if (move3 == null) {
            throw new Error(`Invalid move in PGN: ${node2.move}`);
          } else {
            this._makeMove(move3);
            this._incPositionCount();
          }
        }
        if (node2.comment !== void 0) {
          this._comments[this.fen()] = node2.comment;
        }
        node2 = node2.variations[0];
      }
      const result2 = parsedPgn.result;
      if (result2 && Object.keys(this._header).length && this._header["Result"] !== result2) {
        this.setHeader("Result", result2);
      }
    }
    /*
     * Convert a move from 0x88 coordinates to Standard Algebraic Notation
     * (SAN)
     *
     * @param {boolean} strict Use the strict SAN parser. It will throw errors
     * on overly disambiguated moves (see below):
     *
     * r1bqkbnr/ppp2ppp/2n5/1B1pP3/4P3/8/PPPP2PP/RNBQK1NR b KQkq - 2 4
     * 4. ... Nge7 is overly disambiguated because the knight on c6 is pinned
     * 4. ... Ne7 is technically the valid SAN
     */
    _moveToSan(move3, moves) {
      let output = "";
      if (move3.flags & BITS.KSIDE_CASTLE) {
        output = "O-O";
      } else if (move3.flags & BITS.QSIDE_CASTLE) {
        output = "O-O-O";
      } else if (move3.flags & BITS.NULL_MOVE) {
        return SAN_NULLMOVE;
      } else {
        if (move3.piece !== PAWN) {
          const disambiguator = getDisambiguator(move3, moves);
          output += move3.piece.toUpperCase() + disambiguator;
        }
        if (move3.flags & (BITS.CAPTURE | BITS.EP_CAPTURE)) {
          if (move3.piece === PAWN) {
            output += algebraic(move3.from)[0];
          }
          output += "x";
        }
        output += algebraic(move3.to);
        if (move3.promotion) {
          output += "=" + move3.promotion.toUpperCase();
        }
      }
      this._makeMove(move3);
      if (this.isCheck()) {
        if (this.isCheckmate()) {
          output += "#";
        } else {
          output += "+";
        }
      }
      this._undoMove();
      return output;
    }
    // convert a move from Standard Algebraic Notation (SAN) to 0x88 coordinates
    _moveFromSan(move3, strict = false) {
      let cleanMove = strippedSan(move3);
      if (!strict) {
        if (cleanMove === "0-0") {
          cleanMove = "O-O";
        } else if (cleanMove === "0-0-0") {
          cleanMove = "O-O-O";
        }
      }
      if (cleanMove == SAN_NULLMOVE) {
        const res = {
          color: this._turn,
          from: 0,
          to: 0,
          piece: "k",
          flags: BITS.NULL_MOVE
        };
        return res;
      }
      let pieceType = inferPieceType(cleanMove);
      let moves = this._moves({ legal: true, piece: pieceType });
      for (let i = 0, len = moves.length; i < len; i++) {
        if (cleanMove === strippedSan(this._moveToSan(moves[i], moves))) {
          return moves[i];
        }
      }
      if (strict) {
        return null;
      }
      let piece = void 0;
      let matches = void 0;
      let from = void 0;
      let to = void 0;
      let promotion = void 0;
      let overlyDisambiguated = false;
      matches = cleanMove.match(/([pnbrqkPNBRQK])?([a-h][1-8])x?-?([a-h][1-8])([qrbnQRBN])?/);
      if (matches) {
        piece = matches[1];
        from = matches[2];
        to = matches[3];
        promotion = matches[4];
        if (from.length == 1) {
          overlyDisambiguated = true;
        }
      } else {
        matches = cleanMove.match(/([pnbrqkPNBRQK])?([a-h]?[1-8]?)x?-?([a-h][1-8])([qrbnQRBN])?/);
        if (matches) {
          piece = matches[1];
          from = matches[2];
          to = matches[3];
          promotion = matches[4];
          if (from.length == 1) {
            overlyDisambiguated = true;
          }
        }
      }
      pieceType = inferPieceType(cleanMove);
      moves = this._moves({
        legal: true,
        piece: piece ? piece : pieceType
      });
      if (!to) {
        return null;
      }
      for (let i = 0, len = moves.length; i < len; i++) {
        if (!from) {
          if (cleanMove === strippedSan(this._moveToSan(moves[i], moves)).replace("x", "")) {
            return moves[i];
          }
        } else if ((!piece || piece.toLowerCase() == moves[i].piece) && Ox88[from] == moves[i].from && Ox88[to] == moves[i].to && (!promotion || promotion.toLowerCase() == moves[i].promotion)) {
          return moves[i];
        } else if (overlyDisambiguated) {
          const square = algebraic(moves[i].from);
          if ((!piece || piece.toLowerCase() == moves[i].piece) && Ox88[to] == moves[i].to && (from == square[0] || from == square[1]) && (!promotion || promotion.toLowerCase() == moves[i].promotion)) {
            return moves[i];
          }
        }
      }
      return null;
    }
    ascii() {
      let s = "   +------------------------+\n";
      for (let i = Ox88.a8; i <= Ox88.h1; i++) {
        if (file(i) === 0) {
          s += " " + "87654321"[rank(i)] + " |";
        }
        if (this._board[i]) {
          const piece = this._board[i].type;
          const color2 = this._board[i].color;
          const symbol = color2 === WHITE ? piece.toUpperCase() : piece.toLowerCase();
          s += " " + symbol + " ";
        } else {
          s += " . ";
        }
        if (i + 1 & 136) {
          s += "|\n";
          i += 8;
        }
      }
      s += "   +------------------------+\n";
      s += "     a  b  c  d  e  f  g  h";
      return s;
    }
    perft(depth) {
      const moves = this._moves({ legal: false });
      let nodes = 0;
      const color2 = this._turn;
      for (let i = 0, len = moves.length; i < len; i++) {
        this._makeMove(moves[i]);
        if (!this._isKingAttacked(color2)) {
          if (depth - 1 > 0) {
            nodes += this.perft(depth - 1);
          } else {
            nodes++;
          }
        }
        this._undoMove();
      }
      return nodes;
    }
    setTurn(color2) {
      if (this._turn == color2) {
        return false;
      }
      this.move("--");
      return true;
    }
    turn() {
      return this._turn;
    }
    board() {
      const output = [];
      let row = [];
      for (let i = Ox88.a8; i <= Ox88.h1; i++) {
        if (this._board[i] == null) {
          row.push(null);
        } else {
          row.push({
            square: algebraic(i),
            type: this._board[i].type,
            color: this._board[i].color
          });
        }
        if (i + 1 & 136) {
          output.push(row);
          row = [];
          i += 8;
        }
      }
      return output;
    }
    squareColor(square) {
      if (square in Ox88) {
        const sq = Ox88[square];
        return (rank(sq) + file(sq)) % 2 === 0 ? "light" : "dark";
      }
      return null;
    }
    history({ verbose = false } = {}) {
      const reversedHistory = [];
      const moveHistory = [];
      while (this._history.length > 0) {
        reversedHistory.push(this._undoMove());
      }
      while (true) {
        const move3 = reversedHistory.pop();
        if (!move3) {
          break;
        }
        if (verbose) {
          moveHistory.push(new Move(this, move3));
        } else {
          moveHistory.push(this._moveToSan(move3, this._moves()));
        }
        this._makeMove(move3);
      }
      return moveHistory;
    }
    /*
     * Keeps track of position occurrence counts for the purpose of repetition
     * checking. Old positions are removed from the map if their counts are reduced to 0.
     */
    _getPositionCount(hash2) {
      return this._positionCount.get(hash2) ?? 0;
    }
    _incPositionCount() {
      this._positionCount.set(this._hash, (this._positionCount.get(this._hash) ?? 0) + 1);
    }
    _decPositionCount(hash2) {
      const currentCount = this._positionCount.get(hash2) ?? 0;
      if (currentCount === 1) {
        this._positionCount.delete(hash2);
      } else {
        this._positionCount.set(hash2, currentCount - 1);
      }
    }
    _pruneComments() {
      const reversedHistory = [];
      const currentComments = {};
      const copyComment = (fen) => {
        if (fen in this._comments) {
          currentComments[fen] = this._comments[fen];
        }
      };
      while (this._history.length > 0) {
        reversedHistory.push(this._undoMove());
      }
      copyComment(this.fen());
      while (true) {
        const move3 = reversedHistory.pop();
        if (!move3) {
          break;
        }
        this._makeMove(move3);
        copyComment(this.fen());
      }
      this._comments = currentComments;
    }
    getComment() {
      return this._comments[this.fen()];
    }
    setComment(comment) {
      this._comments[this.fen()] = comment.replace("{", "[").replace("}", "]");
    }
    /**
     * @deprecated Renamed to `removeComment` for consistency
     */
    deleteComment() {
      return this.removeComment();
    }
    removeComment() {
      const comment = this._comments[this.fen()];
      delete this._comments[this.fen()];
      return comment;
    }
    getComments() {
      this._pruneComments();
      return Object.keys(this._comments).map((fen) => {
        return { fen, comment: this._comments[fen] };
      });
    }
    /**
     * @deprecated Renamed to `removeComments` for consistency
     */
    deleteComments() {
      return this.removeComments();
    }
    removeComments() {
      this._pruneComments();
      return Object.keys(this._comments).map((fen) => {
        const comment = this._comments[fen];
        delete this._comments[fen];
        return { fen, comment };
      });
    }
    setCastlingRights(color2, rights) {
      for (const side2 of [KING, QUEEN]) {
        if (rights[side2] !== void 0) {
          if (rights[side2]) {
            this._castling[color2] |= SIDES[side2];
          } else {
            this._castling[color2] &= ~SIDES[side2];
          }
        }
      }
      this._updateCastlingRights();
      const result2 = this.getCastlingRights(color2);
      return (rights[KING] === void 0 || rights[KING] === result2[KING]) && (rights[QUEEN] === void 0 || rights[QUEEN] === result2[QUEEN]);
    }
    getCastlingRights(color2) {
      return {
        [KING]: (this._castling[color2] & SIDES[KING]) !== 0,
        [QUEEN]: (this._castling[color2] & SIDES[QUEEN]) !== 0
      };
    }
    moveNumber() {
      return this._moveNumber;
    }
  };

  // src/analysis.js
  function scoreLine(line2, turn2) {
    const m = /\bscore (cp|mate) (-?\d+)\b/.exec(line2);
    if (!m || /\b(upperbound|lowerbound)\b/.test(line2)) return null;
    const sign = turn2 === "w" ? 1 : -1, n = Number(m[2]);
    return m[1] === "mate" ? { cp: Math.sign(n) * sign * 1e4, mate: n * sign } : { cp: n * sign };
  }
  var chance = (cp) => 1 / (1 + Math.exp(-cp / 290));
  function grade(before, after, move3) {
    const loss = before.best === move3.lan ? 0 : Math.max(
      0,
      (chance(before.cp) - chance(after.cp)) * (move3.color === "w" ? 100 : -100)
    );
    const label = before.best === move3.lan ? "Best" : loss >= 20 ? "Blunder" : loss >= 10 ? "Mistake" : loss >= 5 ? "Inaccuracy" : "Good";
    return { label, loss, accuracy: 100 * Math.exp(-loss / 25) };
  }
  function readGame(text) {
    if (!text.trim() || text.length > 25e4)
      throw Error("Select one PGN under 250 KB.");
    if ((text.match(/^\s*\[Event\s/gm) || []).length > 1)
      throw Error("Import one game at a time.");
    const game2 = new Chess();
    try {
      game2.loadPgn(text.trim().replace(/^\uFEFF/, ""));
    } catch {
      throw Error("Invalid PGN. Check the headers and move notation.");
    }
    const moves = game2.history({ verbose: true });
    if (!moves.length || moves.length > 1e3)
      throw Error("Use a game with 1\u20131,000 half-moves.");
    if (moves[0].before !== new Chess().fen())
      throw Error("Use a PGN starting from the standard opening position.");
    const result2 = (/* @__PURE__ */ new Map([
      ["1-0", "White wins"],
      ["0-1", "Black wins"],
      ["1/2-1/2", "Draw"]
    ])).get(game2.getHeaders().Result) || "Unfinished";
    return {
      id: "pgn-" + Date.now(),
      mode: "review",
      side: "w",
      moves: moves.map((m) => m.lan),
      result: result2 + " \xB7 Imported PGN",
      level: 1,
      pace: "0",
      date: Date.now(),
      clock: [0, 0],
      stamps: moves.map(() => [0, 0])
    };
  }
  var categories = ["Best", "Good", "Inaccuracy", "Mistake", "Blunder"];
  function summarize(grades2) {
    const buckets = new Map(categories.map((label) => [label, [[], []]]));
    grades2.forEach((g, ply) => {
      if (g && ply) buckets.get(g.label)[(ply - 1) % 2].push(ply);
    });
    return buckets;
  }
  function evaluator(getVersion = () => defaultVersion) {
    let worker2, serial = 0, alarm;
    function cancel4() {
      serial++;
      clearTimeout(alarm);
      worker2?.terminate();
      worker2 = null;
    }
    function run(positions, onPosition, fail) {
      cancel4();
      const id = serial;
      let i = 0, score, chess;
      function error() {
        if (serial !== id) return;
        cancel4();
        fail();
      }
      function watch() {
        clearTimeout(alarm);
        alarm = setTimeout(error, 13e3);
      }
      function done(data) {
        onPosition(i++, data);
        if (i === positions.length) cancel4();
        else queueMicrotask(next);
      }
      function next() {
        if (serial !== id) return;
        watch();
        score = null;
        chess = new Chess(positions[i]);
        if (chess.isCheckmate())
          return done({ cp: chess.turn() === "w" ? -1e4 : 1e4, mated: true });
        if (chess.isDraw()) return done({ cp: 0, draw: true });
        worker2.postMessage("position fen " + chess.fen());
        worker2.postMessage("go depth 12 movetime 180");
      }
      try {
        worker2 = new Worker(workerPath(getVersion()));
        worker2.onerror = error;
        worker2.onmessage = ({ data }) => {
          if (serial !== id || typeof data !== "string") return;
          if (data === "uciok") {
            worker2.postMessage("setoption name Hash value 16");
            worker2.postMessage("isready");
          } else if (data === "readyok") next();
          else if (data.startsWith("info ") && chess) {
            const nextScore = scoreLine(data, chess.turn());
            if (nextScore) {
              nextScore.pv = data.split(" pv ")[1]?.trim().split(/\s+/).slice(0, 5);
              score = nextScore;
            }
          } else if (data.startsWith("bestmove ")) {
            const best = data.split(" ")[1], m = chess.moves({ verbose: true }).find((v) => v.lan === best);
            if (!score || !m) return error();
            done({ ...score, best, san: m.san });
          }
        };
        watch();
        worker2.postMessage("uci");
      } catch {
        error();
      }
    }
    return { run, cancel: cancel4 };
  }

  // src/i18n.js
  var locales = ["en", "az", "tr", "ru"];
  var messages = /* @__PURE__ */ new Map([
    ["Evaluation bar", ["Qiym\u0259tl\u0259ndirm\u0259 zola\u011F\u0131", "De\u011Ferlendirme \xE7ubu\u011Fu", "\u0428\u043A\u0430\u043B\u0430 \u043E\u0446\u0435\u043D\u043A\u0438"]],
    ["{move} recaptures on {square} after {prior}.", ["{move} gedi\u015Fi il\u0259 {square} xanas\u0131nda cavab z\u0259rb\u0259si endirilir (\u0259vv\u0259lki gedi\u015F {prior}).", "{move} ile {square} karesinde ta\u015F geri al\u0131n\u0131r (\xF6nceki hamle {prior}).", "\u0425\u043E\u0434 {move} \u043E\u0442\u044B\u0433\u0440\u044B\u0432\u0430\u0435\u0442 \u043C\u0430\u0442\u0435\u0440\u0438\u0430\u043B \u043D\u0430 \u043F\u043E\u043B\u0435 {square} \u043F\u043E\u0441\u043B\u0435 {prior}."]],
    ["{side} is still worse, but this line limits further losses.", ["{side} h\u0259l\u0259 d\u0259 z\u0259if m\xF6vqed\u0259dir, amma bu variant \u0259lav\u0259 itkil\u0259ri azald\u0131r.", "{side} h\xE2l\xE2 dezavantajl\u0131 ancak bu devam yolu daha fazla kayb\u0131 s\u0131n\u0131rl\u0131yor.", "{side} \u0432\u0441\u0451 \u0435\u0449\u0451 \u0441\u0442\u043E\u044F\u0442 \u0445\u0443\u0436\u0435, \u043D\u043E \u044D\u0442\u043E\u0442 \u0432\u0430\u0440\u0438\u0430\u043D\u0442 \u043E\u0433\u0440\u0430\u043D\u0438\u0447\u0438\u0432\u0430\u0435\u0442 \u0434\u0430\u043B\u044C\u043D\u0435\u0439\u0448\u0438\u0435 \u043F\u043E\u0442\u0435\u0440\u0438."]],
    ["After {reply}, the recapture {response} is available.", ["{reply} gedi\u015Find\u0259n sonra {response} il\u0259 fiquru geri almaq olar.", "{reply} sonras\u0131nda {response} ile ta\u015F geri al\u0131nabilir.", "\u041F\u043E\u0441\u043B\u0435 {reply} \u043C\u043E\u0436\u043D\u043E \u043E\u0442\u0432\u0435\u0442\u0438\u0442\u044C \u0432\u0437\u044F\u0442\u0438\u0435\u043C {response}."]],
    ["Import online", ["\u0130nternetd\u0259n idxal et", "\xC7evrimi\xE7i i\xE7e aktar", "\u0418\u043C\u043F\u043E\u0440\u0442 \u0441 \u0441\u0430\u0439\u0442\u0430"]],
    ["Username", ["\u0130stifad\u0259\xE7i ad\u0131", "Kullan\u0131c\u0131 ad\u0131", "\u0418\u043C\u044F \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044F"]],
    ["Find games", ["Partiyalar\u0131 tap", "Oyunlar\u0131 bul", "\u041D\u0430\u0439\u0442\u0438 \u043F\u0430\u0440\u0442\u0438\u0438"]],
    ["Month (optional)", ["Ay (ist\u0259y\u0259 g\xF6r\u0259)", "Ay (iste\u011Fe ba\u011Fl\u0131)", "\u041C\u0435\u0441\u044F\u0446 (\u043D\u0435\u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u043E)"]],
    ["Search up to 25 public standard games. Only the game you choose is saved.", ["Ham\u0131ya a\xE7\u0131q olan \u0259n \xE7ox 25 standart partiya g\xF6st\u0259rilir. Yaln\u0131z se\xE7diyiniz partiya saxlan\u0131l\u0131r.", "Herkese a\xE7\u0131k en fazla 25 standart oyun g\xF6sterilir. Yaln\u0131zca se\xE7ti\u011Finiz oyun kaydedilir.", "\u041F\u043E\u043A\u0430\u0437\u0430\u043D\u044B \u0434\u043E 25 \u043E\u0431\u0449\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B\u0445 \u043F\u0430\u0440\u0442\u0438\u0439 \u0432 \u043A\u043B\u0430\u0441\u0441\u0438\u0447\u0435\u0441\u043A\u0438\u0435 \u0448\u0430\u0445\u043C\u0430\u0442\u044B. \u0421\u043E\u0445\u0440\u0430\u043D\u044F\u0435\u0442\u0441\u044F \u0442\u043E\u043B\u044C\u043A\u043E \u0432\u044B\u0431\u0440\u0430\u043D\u043D\u0430\u044F \u043F\u0430\u0440\u0442\u0438\u044F."]],
    ["Back to My games", ["Partiyalar\u0131ma qay\u0131t", "Oyunlar\u0131ma d\xF6n", "\u0412\u0435\u0440\u043D\u0443\u0442\u044C\u0441\u044F \u043A \u043C\u043E\u0438\u043C \u043F\u0430\u0440\u0442\u0438\u044F\u043C"]],
    ["Player or archive not found. Check the username and month.", ["Oyun\xE7u v\u0259 ya arxiv tap\u0131lmad\u0131. \u0130stifad\u0259\xE7i ad\u0131n\u0131 v\u0259 ay\u0131 yoxlay\u0131n.", "Oyuncu veya ar\u015Fiv bulunamad\u0131. Kullan\u0131c\u0131 ad\u0131n\u0131 ve ay\u0131 kontrol edin.", "\u0418\u0433\u0440\u043E\u043A \u0438\u043B\u0438 \u0430\u0440\u0445\u0438\u0432 \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D. \u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u0438\u043C\u044F \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044F \u0438 \u043C\u0435\u0441\u044F\u0446."]],
    ["Check the username and month.", ["\u0130stifad\u0259\xE7i ad\u0131n\u0131 v\u0259 ay\u0131 yoxlay\u0131n.", "Kullan\u0131c\u0131 ad\u0131n\u0131 ve ay\u0131 kontrol edin.", "\u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u0438\u043C\u044F \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044F \u0438 \u043C\u0435\u0441\u044F\u0446."]],
    ["Too many requests. Wait a minute and try again.", ["H\u0259ddind\u0259n art\u0131q sor\u011Fu g\xF6nd\u0259rilib. Bir d\u0259qiq\u0259 g\xF6zl\u0259yib yenid\u0259n c\u0259hd edin.", "\xC7ok fazla istek g\xF6nderildi. Bir dakika bekleyip tekrar deneyin.", "\u0421\u043B\u0438\u0448\u043A\u043E\u043C \u043C\u043D\u043E\u0433\u043E \u0437\u0430\u043F\u0440\u043E\u0441\u043E\u0432. \u041F\u043E\u0432\u0442\u043E\u0440\u0438\u0442\u0435 \u043F\u043E\u043F\u044B\u0442\u043A\u0443 \u0447\u0435\u0440\u0435\u0437 \u043C\u0438\u043D\u0443\u0442\u0443."]],
    ["A search is already running.", ["Axtar\u0131\u015F art\u0131q gedir.", "Arama zaten s\xFCr\xFCyor.", "\u041F\u043E\u0438\u0441\u043A \u0443\u0436\u0435 \u0438\u0434\u0451\u0442."]],
    ["Finding games\u2026", ["Partiyalar axtar\u0131l\u0131r\u2026", "Oyunlar aran\u0131yor\u2026", "\u041F\u043E\u0438\u0441\u043A \u043F\u0430\u0440\u0442\u0438\u0439\u2026"]],
    ["Could not reach the chess site. Try again later.", ["\u015Eahmat sayt\u0131na qo\u015Fulmaq m\xFCmk\xFCn olmad\u0131. Daha sonra yenid\u0259n c\u0259hd edin.", "Satran\xE7 sitesine ba\u011Flan\u0131lamad\u0131. Daha sonra tekrar deneyin.", "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0438\u0442\u044C\u0441\u044F \u043A \u0441\u0430\u0439\u0442\u0443. \u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u043F\u043E\u0437\u0436\u0435."]],
    ["This game cannot be imported.", ["Bu partiyan\u0131 idxal etm\u0259k m\xFCmk\xFCn deyil.", "Bu oyun i\xE7e aktar\u0131lam\u0131yor.", "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0438\u043C\u043F\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u044D\u0442\u0443 \u043F\u0430\u0440\u0442\u0438\u044E."]],
    ["No finished standard games found. Try another month.", ["Ba\u015Fa \xE7atm\u0131\u015F standart partiya tap\u0131lmad\u0131. Ba\u015Fqa ay se\xE7in.", "Tamamlanm\u0131\u015F standart oyun bulunamad\u0131. Ba\u015Fka bir ay se\xE7in.", "\u0417\u0430\u0432\u0435\u0440\u0448\u0451\u043D\u043D\u044B\u0445 \u043F\u0430\u0440\u0442\u0438\u0439 \u0432 \u043E\u0431\u044B\u0447\u043D\u044B\u0435 \u0448\u0430\u0445\u043C\u0430\u0442\u044B \u043D\u0435 \u043D\u0430\u0439\u0434\u0435\u043D\u043E. \u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0434\u0440\u0443\u0433\u043E\u0439 \u043C\u0435\u0441\u044F\u0446."]],
    ["Possible reply", ["M\xFCmk\xFCn cavab", "Olas\u0131 yan\u0131t", "\u0412\u043E\u0437\u043C\u043E\u0436\u043D\u044B\u0439 \u043E\u0442\u0432\u0435\u0442"]],
    ["Best line", ["\u018Fn yax\u015F\u0131 variant", "En iyi devam yolu", "\u041B\u0443\u0447\u0448\u0438\u0439 \u0432\u0430\u0440\u0438\u0430\u043D\u0442"]],
    ["{move} is checkmate.", ["{move} gedi\u015Fi il\u0259 mat verilir.", "{move} ile mat.", "{move} \u0441\u0442\u0430\u0432\u0438\u0442 \u043C\u0430\u0442."]],
    ["{move} promotes the pawn.", ["{move} gedi\u015Fi il\u0259 piyada ba\u015Fqa fiqura \xE7evrilir.", "{move} ile piyon terfi eder.", "\u041F\u043E\u0441\u043B\u0435 {move} \u043F\u0435\u0448\u043A\u0430 \u043F\u0440\u0435\u0432\u0440\u0430\u0449\u0430\u0435\u0442\u0441\u044F \u0432 \u0444\u0438\u0433\u0443\u0440\u0443."]],
    ["Castling moves the king off the center files and brings the rook into play.", ["Qalaqurma \u015Fah\u0131 m\u0259rk\u0259zd\u0259n uzaqla\u015Fd\u0131r\u0131r v\u0259 topu oyuna daxil edir.", "Rok, \u015Fah\u0131 merkezden uzakla\u015Ft\u0131r\u0131r ve kaleyi oyuna sokar.", "\u0420\u043E\u043A\u0438\u0440\u043E\u0432\u043A\u0430 \u0443\u0432\u043E\u0434\u0438\u0442 \u043A\u043E\u0440\u043E\u043B\u044F \u0438\u0437 \u0446\u0435\u043D\u0442\u0440\u0430 \u0438 \u0432\u0432\u043E\u0434\u0438\u0442 \u043B\u0430\u0434\u044C\u044E \u0432 \u0438\u0433\u0440\u0443."]],
    ["{move} takes the piece on {square}.", ["{move} gedi\u015Fi il\u0259 {square} xanas\u0131ndak\u0131 fiqur vurulur.", "{move} ile {square} karesindeki ta\u015F al\u0131n\u0131r.", "\u0425\u043E\u0434 {move} \u0437\u0430\u0431\u0438\u0440\u0430\u0435\u0442 \u0444\u0438\u0433\u0443\u0440\u0443 \u043D\u0430 \u043F\u043E\u043B\u0435 {square}."]],
    ["{move} forces a response to check.", ["{move} \u015Fah verir v\u0259 r\u0259qibi \u015Fah\u0131 m\xFCdafi\u0259 etm\u0259y\u0259 m\u0259cbur edir.", "{move} \u015Fah \xE7eker ve rakibi \u015Fah tehdidini gidermeye zorlar.", "\u041F\u043E\u0441\u043B\u0435 {move} \u0441\u043E\u043F\u0435\u0440\u043D\u0438\u043A \u043E\u0431\u044F\u0437\u0430\u043D \u0437\u0430\u0449\u0438\u0442\u0438\u0442\u044C\u0441\u044F \u043E\u0442 \u0448\u0430\u0445\u0430."]],
    ["{move} attacks both {a} and {b}.", ["{move} h\u0259m {a}, h\u0259m d\u0259 {b} xanalar\u0131na h\xFCcum edir.", "{move} hem {a} hem de {b} karesine sald\u0131r\u0131r.", "\u0425\u043E\u0434 {move} \u043E\u0434\u043D\u043E\u0432\u0440\u0435\u043C\u0435\u043D\u043D\u043E \u0430\u0442\u0430\u043A\u0443\u0435\u0442 \u043F\u043E\u043B\u044F {a} \u0438 {b}."]],
    ["{move} attacks the piece on {square}.", ["{move} gedi\u015Fi {square} xanas\u0131ndak\u0131 fiqura h\xFCcum edir.", "{move} hamlesi {square} karesindeki ta\u015Fa sald\u0131r\u0131r.", "\u0425\u043E\u0434 {move} \u043D\u0430\u043F\u0430\u0434\u0430\u0435\u0442 \u043D\u0430 \u0444\u0438\u0433\u0443\u0440\u0443 \u043D\u0430 \u043F\u043E\u043B\u0435 {square}."]],
    ["{move} develops a piece off the back rank.", ["{move} gedi\u015Fi il\u0259 fiqur arxa s\u0131radan oyuna \xE7\u0131x\u0131r.", "{move} ile arka s\u0131radaki ta\u015F oyuna girer.", "\u0425\u043E\u0434 {move} \u0432\u044B\u0432\u043E\u0434\u0438\u0442 \u0444\u0438\u0433\u0443\u0440\u0443 \u0441 \u043F\u043E\u0441\u043B\u0435\u0434\u043D\u0435\u0439 \u0433\u043E\u0440\u0438\u0437\u043E\u043D\u0442\u0430\u043B\u0438."]],
    ["{move} occupies the center.", ["{move} gedi\u015Fi il\u0259 m\u0259rk\u0259zd\u0259 yer tutulur.", "{move} ile merkezde yer kazan\u0131l\u0131r.", "\u0425\u043E\u0434 {move} \u0437\u0430\u043D\u0438\u043C\u0430\u0435\u0442 \u0446\u0435\u043D\u0442\u0440."]],
    ["{move} controls {square} in the center.", ["{move} gedi\u015Fi m\u0259rk\u0259zd\u0259 {square} sah\u0259sin\u0259 n\u0259zar\u0259t edir.", "{move} merkezde {square} karesini kontrol eder.", "\u0425\u043E\u0434 {move} \u0431\u0435\u0440\u0451\u0442 \u043F\u043E\u0434 \u043A\u043E\u043D\u0442\u0440\u043E\u043B\u044C \u0446\u0435\u043D\u0442\u0440 ({square})."]],
    ["{move} moves an attacked piece out of danger.", ["{move} gedi\u015Fi il\u0259 fiqur h\xFCcumdan yay\u0131n\u0131r.", "{move} tehdit alt\u0131ndaki ta\u015F\u0131 kurtar\u0131r.", "\u0425\u043E\u0434 {move} \u0443\u0432\u043E\u0434\u0438\u0442 \u0444\u0438\u0433\u0443\u0440\u0443 \u0438\u0437-\u043F\u043E\u0434 \u0443\u0434\u0430\u0440\u0430."]],
    ["This move ends the game in a draw.", ["Bu gedi\u015Fl\u0259 partiya he\xE7-he\xE7\u0259 ba\u015Fa \xE7at\u0131r.", "Bu hamleyle oyun berabere biter.", "\u042D\u0442\u043E\u0442 \u0445\u043E\u0434 \u0437\u0430\u0432\u0435\u0440\u0448\u0430\u0435\u0442 \u043F\u0430\u0440\u0442\u0438\u044E \u0432\u043D\u0438\u0447\u044C\u044E."]],
    ["{move} allows forced mate. It starts with {reply}.", ["{move} gedi\u015Find\u0259n sonra r\u0259qib m\u0259cburi mat ver\u0259 bil\u0259r. \u0130lk gedi\u015F {reply} olur.", "{move} zorunlu mata izin verir. Mat dizisi {reply} ile ba\u015Flar.", "\u041F\u043E\u0441\u043B\u0435 {move} \u0443 \u0441\u043E\u043F\u0435\u0440\u043D\u0438\u043A\u0430 \u0435\u0441\u0442\u044C \u0444\u043E\u0440\u0441\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0439 \u043C\u0430\u0442, \u043D\u0430\u0447\u0438\u043D\u0430\u044F \u0441 {reply}."]],
    ["Stockfish finds a forced mate even against the best defense.", ["Stockfish \u0259n yax\u015F\u0131 m\xFCdafi\u0259y\u0259 qar\u015F\u0131 bel\u0259 m\u0259cburi mat tap\u0131r.", "Stockfish en iyi savunmaya kar\u015F\u0131 bile zorunlu mat buluyor.", "Stockfish \u043D\u0430\u0448\u0451\u043B \u0444\u043E\u0440\u0441\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0439 \u043C\u0430\u0442 \u0434\u0430\u0436\u0435 \u043F\u0440\u0438 \u043B\u0443\u0447\u0448\u0435\u0439 \u0437\u0430\u0449\u0438\u0442\u0435."]],
    ["Stockfish saw a forced mate with {best}. It no longer sees one after {move}.", ["Stockfish {best} il\u0259 m\u0259cburi mat tapm\u0131\u015Fd\u0131. {move} gedi\u015Find\u0259n sonra bel\u0259 mat g\xF6rm\xFCr.", "Stockfish {best} ile zorunlu mat bulmu\u015Ftu. {move} sonras\u0131nda art\u0131k mat g\xF6remiyor.", "Stockfish \u0432\u0438\u0434\u0435\u043B \u0444\u043E\u0440\u0441\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0439 \u043C\u0430\u0442 \u043F\u043E\u0441\u043B\u0435 {best}. \u041F\u043E\u0441\u043B\u0435 {move} \u0434\u0432\u0438\u0436\u043E\u043A \u0435\u0433\u043E \u0443\u0436\u0435 \u043D\u0435 \u0432\u0438\u0434\u0438\u0442."]],
    ["Estimated winning chances fell by {loss} percentage points.", ["T\u0259xmini q\u0259l\u0259b\u0259 ehtimal\u0131 {loss} faiz b\u0259ndi azald\u0131.", "Tahmini kazanma olas\u0131l\u0131\u011F\u0131 {loss} y\xFCzde puan d\xFC\u015Ft\xFC.", "\u0428\u0430\u043D\u0441\u044B \u043D\u0430 \u043F\u043E\u0431\u0435\u0434\u0443 \u0441\u043D\u0438\u0437\u0438\u043B\u0438\u0441\u044C \u043F\u0440\u0438\u043C\u0435\u0440\u043D\u043E \u043D\u0430 {loss} \u043F. \u043F."]],
    ["The opponent already had a forced mate.", ["R\u0259qibin art\u0131q m\u0259cburi mat imkan\u0131 var idi.", "Rakibin zaten zorunlu mat\u0131 vard\u0131.", "\u0423 \u0441\u043E\u043F\u0435\u0440\u043D\u0438\u043A\u0430 \u0443\u0436\u0435 \u0431\u044B\u043B \u0444\u043E\u0440\u0441\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u044B\u0439 \u043C\u0430\u0442."]],
    ["{piece} on {square} can be taken with {reply}.", ["{piece} ({square}) r\u0259qibin {reply} gedi\u015Fi il\u0259 vurula bil\u0259r.", "{piece} ({square}), {reply} ile al\u0131nabilir.", "{piece} \u043D\u0430 \u043F\u043E\u043B\u0435 {square} \u043F\u043E\u0434 \u0443\u0434\u0430\u0440\u043E\u043C. \u0421\u043E\u043F\u0435\u0440\u043D\u0438\u043A \u043C\u043E\u0436\u0435\u0442 \u0441\u044B\u0433\u0440\u0430\u0442\u044C {reply}."]],
    ["Stockfish preferred {best}. The move played allows {reply}.", ["Stockfish {best} gedi\u015Fin\u0259 \xFCst\xFCnl\xFCk verirdi. Oynan\u0131lan gedi\u015F {reply} cavab\u0131na imkan yarad\u0131r.", "Stockfish {best} hamlesini tercih etti. Oynanan hamle {reply} yan\u0131t\u0131na izin veriyor.", "Stockfish \u043F\u0440\u0435\u0434\u043F\u043E\u0447\u0438\u0442\u0430\u0435\u0442 {best}. \u041D\u0430 \u0441\u044B\u0433\u0440\u0430\u043D\u043D\u044B\u0439 \u0445\u043E\u0434 \u043C\u043E\u0436\u043D\u043E \u043E\u0442\u0432\u0435\u0442\u0438\u0442\u044C {reply}."]],
    ["Stockfish ranks this move first.", ["Stockfish bu gedi\u015Fi \u0259n yax\u015F\u0131 hesab edir.", "Stockfish bu hamleyi en iyi se\xE7enek olarak g\xF6r\xFCyor.", "Stockfish \u0441\u0447\u0438\u0442\u0430\u0435\u0442 \u044D\u0442\u043E\u0442 \u0445\u043E\u0434 \u043B\u0443\u0447\u0448\u0438\u043C."]],
    ["Estimated winning chances drop by less than five percentage points.", ["T\u0259xmini q\u0259l\u0259b\u0259 ehtimal\u0131nda itki be\u015F faiz b\u0259ndind\u0259n azd\u0131r.", "Tahmini kazanma olas\u0131l\u0131\u011F\u0131ndaki kay\u0131p be\u015F y\xFCzde puan\u0131n alt\u0131nda.", "\u041F\u043E\u0442\u0435\u0440\u044F \u0448\u0430\u043D\u0441\u043E\u0432 \u043D\u0430 \u043F\u043E\u0431\u0435\u0434\u0443 \u0441\u043E\u0441\u0442\u0430\u0432\u043B\u044F\u0435\u0442 \u043C\u0435\u043D\u0435\u0435 \u043F\u044F\u0442\u0438 \u043F\u0440\u043E\u0446\u0435\u043D\u0442\u043D\u044B\u0445 \u043F\u0443\u043D\u043A\u0442\u043E\u0432."]],
    ["The position still gives {side} a clear advantage.", ["A\u015Fkar \xFCst\xFCnl\xFCk qal\u0131r ({side}).", "Belirgin \xFCst\xFCnl\xFCk s\xFCr\xFCyor ({side}).", "\u042F\u0432\u043D\u044B\u0439 \u043F\u0435\u0440\u0435\u0432\u0435\u0441 \u0441\u043E\u0445\u0440\u0430\u043D\u044F\u0435\u0442\u0441\u044F ({side})."]],
    ["The position is close to equal.", ["M\xF6vqe t\u0259xmin\u0259n b\u0259rab\u0259rdir.", "Konum dengeli say\u0131l\u0131r.", "\u041F\u043E\u0437\u0438\u0446\u0438\u044F \u0431\u043B\u0438\u0437\u043A\u0430 \u043A \u0440\u0430\u0432\u043D\u043E\u0439."]],
    ["The line shown gains {points} points of material.", ["G\xF6st\u0259ril\u0259n variantda material qazanc\u0131 {points} xald\u0131r.", "G\xF6sterilen devam yolunda {points} puanl\u0131k materyal kazan\u0131l\u0131r.", "\u0412 \u043F\u043E\u043A\u0430\u0437\u0430\u043D\u043D\u043E\u043C \u0432\u0430\u0440\u0438\u0430\u043D\u0442\u0435 \u043C\u0430\u0442\u0435\u0440\u0438\u0430\u043B\u044C\u043D\u044B\u0439 \u0432\u044B\u0438\u0433\u0440\u044B\u0448 \u0441\u043E\u0441\u0442\u0430\u0432\u043B\u044F\u0435\u0442 {points} \u043E\u0447\u043A."]],
    ["Paused \xB7 Press P to resume", ["Fasil\u0259 \xB7 Davam etm\u0259k \xFC\xE7\xFCn P d\xFCym\u0259sini bas\u0131n", "Duraklat\u0131ld\u0131 \xB7 Devam etmek i\xE7in P\u2019ye bas\u0131n", "\u041F\u0430\u0443\u0437\u0430 \xB7 \u041D\u0430\u0436\u043C\u0438\u0442\u0435 P, \u0447\u0442\u043E\u0431\u044B \u043F\u0440\u043E\u0434\u043E\u043B\u0436\u0438\u0442\u044C"]],
    ["Switch to dark mode", ["T\xFCnd rejim\u0259 ke\xE7", "Koyu moda ge\xE7", "\u0412\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0442\u0451\u043C\u043D\u0443\u044E \u0442\u0435\u043C\u0443"]],
    ["Switch to light mode", ["A\xE7\u0131q rejim\u0259 ke\xE7", "A\xE7\u0131k moda ge\xE7", "\u0412\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0441\u0432\u0435\u0442\u043B\u0443\u044E \u0442\u0435\u043C\u0443"]],
    ["Follow system theme", ["Sistemin m\xF6vzusundan istifad\u0259 et", "Sistem temas\u0131n\u0131 kullan", "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u044C \u0441\u0438\u0441\u0442\u0435\u043C\u043D\u0443\u044E \u0442\u0435\u043C\u0443"]],
    ["Display", ["Ekran", "G\xF6r\xFCn\xFCm", "\u042D\u043A\u0440\u0430\u043D"]],
    ["Display settings", ["Ekran parametrl\u0259ri", "G\xF6r\xFCn\xFCm ayarlar\u0131", "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u044D\u043A\u0440\u0430\u043D\u0430"]],
    ["My games", ["Partiyalar\u0131m", "Oyunlar\u0131m", "\u041C\u043E\u0438 \u043F\u0430\u0440\u0442\u0438\u0438"]],
    ["Settings", ["Parametrl\u0259r", "Ayarlar", "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438"]],
    ["Help & credits", ["K\xF6m\u0259k v\u0259 m\xFC\u0259llifl\u0259r", "Yard\u0131m ve katk\u0131da bulunanlar", "\u0421\u043F\u0440\u0430\u0432\u043A\u0430 \u0438 \u0430\u0432\u0442\u043E\u0440\u044B"]],
    ["New game", ["Yeni partiya", "Yeni oyun", "\u041D\u043E\u0432\u0430\u044F \u043F\u0430\u0440\u0442\u0438\u044F"]],
    ["Mute sound", ["S\u0259si s\xF6nd\xFCr", "Sesi kapat", "\u0412\u044B\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0437\u0432\u0443\u043A"]],
    ["Enable sound", ["S\u0259si yand\u0131r", "Sesi a\xE7", "\u0412\u043A\u043B\u044E\u0447\u0438\u0442\u044C \u0437\u0432\u0443\u043A"]],
    ["Your move", ["Gedi\u015F sizindir", "S\u0131ra sizde", "\u0412\u0430\u0448 \u0445\u043E\u0434"]],
    ["Opponent\u2019s turn", ["Gedi\u015F r\u0259qibindir", "S\u0131ra rakibinizde", "\u0425\u043E\u0434 \u0441\u043E\u043F\u0435\u0440\u043D\u0438\u043A\u0430"]],
    ["Clock of the side to move", ["Gedi\u015F n\xF6vb\u0259si olan t\u0259r\u0259fin saat\u0131", "S\u0131radaki oyuncunun saati", "\u0427\u0430\u0441\u044B \u0438\u0433\u0440\u043E\u043A\u0430, \u0447\u0435\u0439 \u0441\u0435\u0439\u0447\u0430\u0441 \u0445\u043E\u0434"]],
    ["Material balance", ["Fiqurlar\u0131n d\u0259y\u0259r f\u0259rqi", "Materyal dengesi", "\u0411\u0430\u043B\u0430\u043D\u0441 \u043C\u0430\u0442\u0435\u0440\u0438\u0430\u043B\u0430"]],
    ["Even", ["B\u0259rab\u0259r", "E\u015Fit", "\u0420\u0430\u0432\u0435\u043D\u0441\u0442\u0432\u043E"]],
    ["Pause game (P)", ["Fasil\u0259 ver (P)", "Duraklat (P)", "\u041F\u0430\u0443\u0437\u0430 (P)"]],
    ["Resume game (P)", ["Davam et (P)", "Devam et (P)", "\u041F\u0440\u043E\u0434\u043E\u043B\u0436\u0438\u0442\u044C (P)"]],
    ["Resign", ["T\u0259slim ol", "Terk et", "\u0421\u0434\u0430\u0442\u044C\u0441\u044F"]],
    ["Adjust difficulty", ["\xC7\u0259tinlik s\u0259viyy\u0259sini d\u0259yi\u015F", "Zorluk seviyesini de\u011Fi\u015Ftir", "\u0418\u0437\u043C\u0435\u043D\u0438\u0442\u044C \u0441\u043B\u043E\u0436\u043D\u043E\u0441\u0442\u044C"]],
    ["Focus mode (B)", ["Diqq\u0259t rejimi (B)", "Odak modu (B)", "\u0420\u0435\u0436\u0438\u043C \u0444\u043E\u043A\u0443\u0441\u0430 (B)"]],
    ["Exit focus mode (B)", ["Diqq\u0259t rejimind\u0259n \xE7\u0131x (B)", "Odak modundan \xE7\u0131k (B)", "\u0412\u044B\u0439\u0442\u0438 \u0438\u0437 \u0440\u0435\u0436\u0438\u043C\u0430 \u0444\u043E\u043A\u0443\u0441\u0430 (B)"]],
    ["Chessboard", ["\u015Eahmat taxtas\u0131", "Satran\xE7 tahtas\u0131", "\u0428\u0430\u0445\u043C\u0430\u0442\u043D\u0430\u044F \u0434\u043E\u0441\u043A\u0430"]],
    ["Game setup", ["Partiya parametrl\u0259ri", "Oyun ayarlar\u0131", "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u043F\u0430\u0440\u0442\u0438\u0438"]],
    ["Difficulty", ["\xC7\u0259tinlik", "Zorluk", "\u0421\u043B\u043E\u0436\u043D\u043E\u0441\u0442\u044C"]],
    ["Offer draw", ["He\xE7-he\xE7\u0259 t\u0259klif et", "Beraberlik teklif et", "\u041F\u0440\u0435\u0434\u043B\u043E\u0436\u0438\u0442\u044C \u043D\u0438\u0447\u044C\u044E"]],
    ["Decline", ["R\u0259dd et", "Reddet", "\u041E\u0442\u043A\u043B\u043E\u043D\u0438\u0442\u044C"]],
    ["Rematch", ["T\u0259krar oyna", "R\xF6van\u015F", "\u0420\u0435\u0432\u0430\u043D\u0448"]],
    ["Draw offered", ["He\xE7-he\xE7\u0259 t\u0259klif edildi", "Beraberlik teklif edildi", "\u041F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u0430 \u043D\u0438\u0447\u044C\u044F"]],
    ["Accept draw", ["He\xE7-he\xE7\u0259ni q\u0259bul et", "Beraberli\u011Fi kabul et", "\u041F\u0440\u0438\u043D\u044F\u0442\u044C \u043D\u0438\u0447\u044C\u044E"]],
    ["Accept rematch", ["T\u0259krar oyuna raz\u0131la\u015F", "R\xF6van\u015F\u0131 kabul et", "\u041F\u0440\u0438\u043D\u044F\u0442\u044C \u0440\u0435\u0432\u0430\u043D\u0448"]],
    ["Requested", ["T\u0259klif g\xF6nd\u0259rildi", "Teklif g\xF6nderildi", "\u0417\u0430\u043F\u0440\u043E\u0441 \u043E\u0442\u043F\u0440\u0430\u0432\u043B\u0435\u043D"]],
    ["Analyze", ["T\u0259hlil et", "Analiz et", "\u0410\u043D\u0430\u043B\u0438\u0437"]],
    ["Analyze game", ["Partiyan\u0131 t\u0259hlil et", "Oyunu analiz et", "\u0410\u043D\u0430\u043B\u0438\u0437 \u043F\u0430\u0440\u0442\u0438\u0438"]],
    ["Evaluate", ["Qiym\u0259tl\u0259ndir", "De\u011Ferlendir", "\u041E\u0446\u0435\u043D\u0438\u0442\u044C"]],
    ["Close analysis", ["T\u0259hlili ba\u011Fla", "Analizi kapat", "\u0417\u0430\u043A\u0440\u044B\u0442\u044C \u0430\u043D\u0430\u043B\u0438\u0437"]],
    ["Evaluation history", ["Qiym\u0259tl\u0259ndirm\u0259 qrafiki", "De\u011Ferlendirme grafi\u011Fi", "\u0413\u0440\u0430\u0444\u0438\u043A \u043E\u0446\u0435\u043D\u043A\u0438"]],
    ["Moves", ["Gedi\u015Fl\u0259r", "Hamleler", "\u0425\u043E\u0434\u044B"]],
    ["Export PGN", ["PGN fayl\u0131n\u0131 ixrac et", "PGN olarak d\u0131\u015Fa aktar", "\u042D\u043A\u0441\u043F\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0432 PGN"]],
    ["Starting position", ["Ba\u015Flan\u011F\u0131c m\xF6vqeyi", "Ba\u015Flang\u0131\xE7 konumu", "\u041D\u0430\u0447\u0430\u043B\u044C\u043D\u0430\u044F \u043F\u043E\u0437\u0438\u0446\u0438\u044F"]],
    ["Previous move (\u2190)", ["\u018Fvv\u0259lki gedi\u015F (\u2190)", "\xD6nceki hamle (\u2190)", "\u041F\u0440\u0435\u0434\u044B\u0434\u0443\u0449\u0438\u0439 \u0445\u043E\u0434 (\u2190)"]],
    ["Next move (\u2192)", ["N\xF6vb\u0259ti gedi\u015F (\u2192)", "Sonraki hamle (\u2192)", "\u0421\u043B\u0435\u0434\u0443\u044E\u0449\u0438\u0439 \u0445\u043E\u0434 (\u2192)"]],
    ["Latest move", ["Son gedi\u015F", "Son hamle", "\u041F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0439 \u0445\u043E\u0434"]],
    ["Last move", ["Son gedi\u015F", "Son hamle", "\u041F\u043E\u0441\u043B\u0435\u0434\u043D\u0438\u0439 \u0445\u043E\u0434"]],
    ["Undo", ["Geri al", "Geri al", "\u041E\u0442\u043C\u0435\u043D\u0430"]],
    ["Undo (U)", ["Gedi\u015Fi geri al (U)", "Hamleyi geri al (U)", "\u041E\u0442\u043C\u0435\u043D\u0438\u0442\u044C \u0445\u043E\u0434 (U)"]],
    ["Hint", ["\u0130pucu", "\u0130pucu", "\u041F\u043E\u0434\u0441\u043A\u0430\u0437\u043A\u0430"]],
    ["Hint (H)", ["\u0130pucu (H)", "\u0130pucu (H)", "\u041F\u043E\u0434\u0441\u043A\u0430\u0437\u043A\u0430 (H)"]],
    ["Flip", ["\xC7evir", "\xC7evir", "\u041F\u043E\u0432\u043E\u0440\u043E\u0442"]],
    ["Flip board (F)", ["Taxtan\u0131 \xE7evir (F)", "Tahtay\u0131 \xE7evir (F)", "\u0420\u0430\u0437\u0432\u0435\u0440\u043D\u0443\u0442\u044C \u0434\u043E\u0441\u043A\u0443 (F)"]],
    ["Board finish", ["Taxtan\u0131n r\u0259ngi", "Tahta rengi", "\u041E\u0444\u043E\u0440\u043C\u043B\u0435\u043D\u0438\u0435"]],
    ["Board and piece settings", ["Taxta v\u0259 fiqur parametrl\u0259ri", "Tahta ve ta\u015F ayarlar\u0131", "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u0434\u043E\u0441\u043A\u0438 \u0438 \u0444\u0438\u0433\u0443\u0440"]],
    ["UI scale", ["\u0130nterfeys miqyas\u0131", "Aray\xFCz \xF6l\xE7e\u011Fi", "\u041C\u0430\u0441\u0448\u0442\u0430\u0431 \u0438\u043D\u0442\u0435\u0440\u0444\u0435\u0439\u0441\u0430"]],
    ["Animation duration", ["Animasiya m\xFCdd\u0259ti", "Animasyon s\xFCresi", "\u0414\u043B\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0441\u0442\u044C \u0430\u043D\u0438\u043C\u0430\u0446\u0438\u0438"]],
    ["Move highlight", ["Gedi\u015Fin r\u0259ngi", "Hamle vurgusu", "\u041F\u043E\u0434\u0441\u0432\u0435\u0442\u043A\u0430 \u0445\u043E\u0434\u0430"]],
    ["Last-move arrow", ["Son gedi\u015Fin oxu", "Son hamle oku", "\u0421\u0442\u0440\u0435\u043B\u043A\u0430 \u043F\u043E\u0441\u043B\u0435\u0434\u043D\u0435\u0433\u043E \u0445\u043E\u0434\u0430"]],
    ["Fullscreen (F11)", ["Tam ekran (F11)", "Tam ekran (F11)", "\u0412\u043E \u0432\u0435\u0441\u044C \u044D\u043A\u0440\u0430\u043D (F11)"]],
    ["Exit fullscreen (F11)", ["Tam ekrandan \xE7\u0131x (F11)", "Tam ekrandan \xE7\u0131k (F11)", "\u0412\u044B\u0439\u0442\u0438 \u0438\u0437 \u043F\u043E\u043B\u043D\u043E\u044D\u043A\u0440\u0430\u043D\u043D\u043E\u0433\u043E \u0440\u0435\u0436\u0438\u043C\u0430 (F11)"]],
    ["Reset colors", ["\u0130lkin r\u0259ngl\u0259ri b\u0259rpa et", "Renkleri s\u0131f\u0131rla", "\u0421\u0431\u0440\u043E\u0441\u0438\u0442\u044C \u0446\u0432\u0435\u0442\u0430"]],
    ["Done", ["Haz\u0131rd\u0131r", "Bitti", "\u0413\u043E\u0442\u043E\u0432\u043E"]],
    ["Close", ["Ba\u011Fla", "Kapat", "\u0417\u0430\u043A\u0440\u044B\u0442\u044C"]],
    ["vs Computer", ["Komp\xFCter\u0259 qar\u015F\u0131", "Bilgisayara kar\u015F\u0131", "\u0421 \u043A\u043E\u043C\u043F\u044C\u044E\u0442\u0435\u0440\u043E\u043C"]],
    ["Pass & play", ["N\xF6vb\u0259 il\u0259", "S\u0131rayla oyna", "\u041D\u0430 \u043E\u0434\u043D\u043E\u043C \u044D\u043A\u0440\u0430\u043D\u0435"]],
    ["LAN match", ["Lokal \u015F\u0259b\u0259k\u0259", "Yerel a\u011F", "\u041F\u043E \u0441\u0435\u0442\u0438"]],
    ["Game review", ["Partiyaya bax\u0131\u015F", "Oyun incelemesi", "\u0420\u0430\u0437\u0431\u043E\u0440 \u043F\u0430\u0440\u0442\u0438\u0438"]],
    ["Computer", ["Komp\xFCter", "Bilgisayar", "\u041A\u043E\u043C\u043F\u044C\u044E\u0442\u0435\u0440"]],
    ["Chess engine", ["\u015Eahmat m\xFCh\u0259rriki", "Satran\xE7 motoru", "\u0428\u0430\u0445\u043C\u0430\u0442\u043D\u044B\u0439 \u0434\u0432\u0438\u0436\u043E\u043A"]],
    ["Play as", ["R\u0259ng se\xE7in", "Renk se\xE7in", "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u0446\u0432\u0435\u0442"]],
    ["White", ["A\u011Flar", "Beyaz", "\u0411\u0435\u043B\u044B\u0435"]],
    ["Black", ["Qaralar", "Siyah", "\u0427\u0451\u0440\u043D\u044B\u0435"]],
    ["Random", ["T\u0259sad\xFCfi", "Rastgele", "\u0421\u043B\u0443\u0447\u0430\u0439\u043D\u043E"]],
    ["You", ["Siz", "Siz", "\u0412\u044B"]],
    ["Opponent", ["R\u0259qib", "Rakip", "\u0421\u043E\u043F\u0435\u0440\u043D\u0438\u043A"]],
    ["Time control", ["Vaxt n\u0259zar\u0259ti", "Zaman kontrol\xFC", "\u041A\u043E\u043D\u0442\u0440\u043E\u043B\u044C \u0432\u0440\u0435\u043C\u0435\u043D\u0438"]],
    ["Unlimited", ["Limitsiz", "S\xFCresiz", "\u0411\u0435\u0437 \u043E\u0433\u0440\u0430\u043D\u0438\u0447\u0435\u043D\u0438\u044F"]],
    ["Custom\u2026", ["Dig\u0259r\u2026", "\xD6zel\u2026", "\u0414\u0440\u0443\u0433\u043E\u0439\u2026"]],
    ["Minutes", ["D\u0259qiq\u0259", "Dakika", "\u041C\u0438\u043D\u0443\u0442\u044B"]],
    ["Increment (sec)", ["\u018Flav\u0259 vaxt (san.)", "Ek s\xFCre (sn.)", "\u0414\u043E\u0431\u0430\u0432\u043B\u0435\u043D\u0438\u0435 (\u0441)"]],
    ["Host address", ["Hostun \xFCnvan\u0131", "Sunucu adresi", "\u0410\u0434\u0440\u0435\u0441 \u0441\u0435\u0440\u0432\u0435\u0440\u0430"]],
    ["Use a trusted private network. Your friend opens the link in a browser. The host keeps both clocks.", ["Etibarl\u0131 \u015F\u0259xsi \u015F\u0259b\u0259k\u0259d\u0259n istifad\u0259 edin. Dostunuz ke\xE7idi brauzerd\u0259 a\xE7\u0131r. H\u0259r iki saat\u0131 oyunu yaradan komp\xFCter idar\u0259 edir.", "G\xFCvendi\u011Finiz \xF6zel bir a\u011F kullan\u0131n. Arkada\u015F\u0131n\u0131z ba\u011Flant\u0131y\u0131 taray\u0131c\u0131da a\xE7ar. Her iki saati de oyunu kuran bilgisayar y\xF6netir.", "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439\u0442\u0435 \u0434\u043E\u0432\u0435\u0440\u0435\u043D\u043D\u0443\u044E \u0447\u0430\u0441\u0442\u043D\u0443\u044E \u0441\u0435\u0442\u044C. \u0414\u0440\u0443\u0433 \u043E\u0442\u043A\u0440\u043E\u0435\u0442 \u0441\u0441\u044B\u043B\u043A\u0443 \u0432 \u0431\u0440\u0430\u0443\u0437\u0435\u0440\u0435. \u041E\u0431\u043E\u0438\u043C\u0438 \u0447\u0430\u0441\u0430\u043C\u0438 \u0443\u043F\u0440\u0430\u0432\u043B\u044F\u0435\u0442 \u043A\u043E\u043C\u043F\u044C\u044E\u0442\u0435\u0440 \u043E\u0440\u0433\u0430\u043D\u0438\u0437\u0430\u0442\u043E\u0440\u0430."]],
    ["Start game", ["Ba\u015Fla", "Oyuna ba\u015Fla", "\u041D\u0430\u0447\u0430\u0442\u044C \u043F\u0430\u0440\u0442\u0438\u044E"]],
    ["Create invitation", ["D\u0259v\u0259t yarat", "Davet olu\u015Ftur", "\u0421\u043E\u0437\u0434\u0430\u0442\u044C \u043F\u0440\u0438\u0433\u043B\u0430\u0448\u0435\u043D\u0438\u0435"]],
    ["Starting a new game closes the current room.", ["Yeni partiya ba\u015Flayanda bu otaq ba\u011Flanacaq.", "Yeni bir oyun ba\u015Flatt\u0131\u011F\u0131n\u0131zda bu oda kapan\u0131r.", "\u041F\u0440\u0438 \u043D\u0430\u0447\u0430\u043B\u0435 \u043D\u043E\u0432\u043E\u0439 \u043F\u0430\u0440\u0442\u0438\u0438 \u044D\u0442\u0430 \u043A\u043E\u043C\u043D\u0430\u0442\u0430 \u0437\u0430\u043A\u0440\u043E\u0435\u0442\u0441\u044F."]],
    ["The current position will be kept in My games.", ["Haz\u0131rk\u0131 m\xF6vqe \u201CPartiyalar\u0131m\u201D b\xF6lm\u0259sind\u0259 saxlanacaq.", "Mevcut konum Oyunlar\u0131m b\xF6l\xFCm\xFCne kaydedilecek.", "\u0422\u0435\u043A\u0443\u0449\u0430\u044F \u043F\u043E\u0437\u0438\u0446\u0438\u044F \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u0441\u044F \u0432 \u0440\u0430\u0437\u0434\u0435\u043B\u0435 \xAB\u041C\u043E\u0438 \u043F\u0430\u0440\u0442\u0438\u0438\xBB."]],
    ["Connect to a private Wi-Fi or Ethernet network first.", ["\u018Fvv\u0259lc\u0259 \u015F\u0259xsi Wi-Fi v\u0259 ya Ethernet \u015F\u0259b\u0259k\u0259sin\u0259 qo\u015Fulun.", "\xD6nce \xF6zel bir Wi-Fi veya Ethernet a\u011F\u0131na ba\u011Flan\u0131n.", "\u041F\u043E\u0434\u043A\u043B\u044E\u0447\u0438\u0442\u0435\u0441\u044C \u043A \u0447\u0430\u0441\u0442\u043D\u043E\u0439 \u0441\u0435\u0442\u0438 Wi-Fi \u0438\u043B\u0438 Ethernet."]],
    ["Choose 1\u2013180 whole minutes and 0\u2013120 seconds of increment.", ["Vaxt\u0131 1\u2013180 tam d\u0259qiq\u0259, \u0259lav\u0259ni is\u0259 0\u2013120 saniy\u0259 aral\u0131\u011F\u0131nda se\xE7in.", "S\xFCreyi 1\u2013180 tam dakika, ek s\xFCreyi 0\u2013120 saniye aras\u0131nda se\xE7in.", "\u0423\u043A\u0430\u0436\u0438\u0442\u0435 \u043E\u0442 1 \u0434\u043E 180 \u0446\u0435\u043B\u044B\u0445 \u043C\u0438\u043D\u0443\u0442 \u0438 \u043E\u0442 0 \u0434\u043E 120 \u0441\u0435\u043A\u0443\u043D\u0434 \u0434\u043E\u0431\u0430\u0432\u043B\u0435\u043D\u0438\u044F."]],
    ["Unable to open this room. Check your network.", ["Ota\u011F\u0131 a\xE7maq m\xFCmk\xFCn olmad\u0131. \u015E\u0259b\u0259k\u0259ni yoxlay\u0131n.", "Oda a\xE7\u0131lamad\u0131. A\u011F\u0131n\u0131z\u0131 kontrol edin.", "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043E\u0442\u043A\u0440\u044B\u0442\u044C \u043A\u043E\u043C\u043D\u0430\u0442\u0443. \u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u0441\u0435\u0442\u044C."]],
    ["Invite a friend", ["Dostunu d\u0259v\u0259t et", "Arkada\u015F\u0131n\u0131 davet et", "\u041F\u0440\u0438\u0433\u043B\u0430\u0441\u0438\u0442\u044C \u0434\u0440\u0443\u0433\u0430"]],
    ["Open this link on a second device connected to the same private network. Keep Walnut64 running on this PC.", ["Ke\xE7idi eyni \u015F\u0259xsi \u015F\u0259b\u0259k\u0259y\u0259 qo\u015Fulmu\u015F dig\u0259r cihazda a\xE7\u0131n. Bu komp\xFCterd\u0259 Walnut64 t\u0259tbiqini ba\u011Flamay\u0131n.", "Ba\u011Flant\u0131y\u0131 ayn\u0131 \xF6zel a\u011Fa ba\u011Fl\u0131 di\u011Fer cihazda a\xE7\u0131n. Bu bilgisayarda Walnut64 a\xE7\u0131k kals\u0131n.", "\u041E\u0442\u043A\u0440\u043E\u0439\u0442\u0435 \u0441\u0441\u044B\u043B\u043A\u0443 \u043D\u0430 \u0434\u0440\u0443\u0433\u043E\u043C \u0443\u0441\u0442\u0440\u043E\u0439\u0441\u0442\u0432\u0435 \u0432 \u0442\u043E\u0439 \u0436\u0435 \u0447\u0430\u0441\u0442\u043D\u043E\u0439 \u0441\u0435\u0442\u0438. \u041D\u0435 \u0437\u0430\u043A\u0440\u044B\u0432\u0430\u0439\u0442\u0435 Walnut64 \u043D\u0430 \u044D\u0442\u043E\u043C \u043A\u043E\u043C\u043F\u044C\u044E\u0442\u0435\u0440\u0435."]],
    ["The first browser to join gets the other seat. Share only with your opponent.", ["\u0130lk qo\u015Fulan \u015F\u0259xs r\u0259qibiniz olacaq. Ke\xE7idi yaln\u0131z r\u0259qibinizl\u0259 payla\u015F\u0131n.", "\u0130lk ba\u011Flanan ki\u015Fi rakibiniz olur. Ba\u011Flant\u0131y\u0131 yaln\u0131zca rakibinizle payla\u015F\u0131n.", "\u041C\u0435\u0441\u0442\u043E \u0441\u043E\u043F\u0435\u0440\u043D\u0438\u043A\u0430 \u0437\u0430\u0439\u043C\u0451\u0442 \u043F\u0435\u0440\u0432\u044B\u0439 \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0438\u0432\u0448\u0438\u0439\u0441\u044F. \u041E\u0442\u043F\u0440\u0430\u0432\u043B\u044F\u0439\u0442\u0435 \u0441\u0441\u044B\u043B\u043A\u0443 \u0442\u043E\u043B\u044C\u043A\u043E \u0441\u043E\u043F\u0435\u0440\u043D\u0438\u043A\u0443."]],
    ["Invitation link", ["D\u0259v\u0259t ke\xE7idi", "Davet ba\u011Flant\u0131s\u0131", "\u0421\u0441\u044B\u043B\u043A\u0430 \u0434\u043B\u044F \u043F\u0440\u0438\u0433\u043B\u0430\u0448\u0435\u043D\u0438\u044F"]],
    ["Invite link", ["D\u0259v\u0259t ke\xE7idi", "Davet ba\u011Flant\u0131s\u0131", "\u041F\u0440\u0438\u0433\u043B\u0430\u0441\u0438\u0442\u044C"]],
    ["Copy link", ["Ke\xE7idi kopyala", "Ba\u011Flant\u0131y\u0131 kopyala", "\u041A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0441\u0441\u044B\u043B\u043A\u0443"]],
    ["Copied", ["Kopyaland\u0131", "Kopyaland\u0131", "\u0421\u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D\u043E"]],
    ["Press Ctrl+C to copy", ["Kopyalamaq \xFC\xE7\xFCn Ctrl+C bas\u0131n", "Kopyalamak i\xE7in Ctrl+C tu\u015Flar\u0131na bas\u0131n", "\u041D\u0430\u0436\u043C\u0438\u0442\u0435 Ctrl+C \u0434\u043B\u044F \u043A\u043E\u043F\u0438\u0440\u043E\u0432\u0430\u043D\u0438\u044F"]],
    ["Connecting\u2026", ["Ba\u011Flant\u0131 qurulur\u2026", "Ba\u011Flan\u0131yor\u2026", "\u041F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435\u2026"]],
    ["Reconnecting\u2026", ["Ba\u011Flant\u0131 b\u0259rpa olunur\u2026", "Yeniden ba\u011Flan\u0131yor\u2026", "\u041F\u043E\u0432\u0442\u043E\u0440\u043D\u043E\u0435 \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u0435\u2026"]],
    ["Waiting for opponent", ["R\u0259qib g\xF6zl\u0259nilir", "Rakip bekleniyor", "\u041E\u0436\u0438\u0434\u0430\u043D\u0438\u0435 \u0441\u043E\u043F\u0435\u0440\u043D\u0438\u043A\u0430"]],
    ["Waiting for players", ["Oyun\xE7ular g\xF6zl\u0259nilir", "Oyuncular bekleniyor", "\u041E\u0436\u0438\u0434\u0430\u043D\u0438\u0435 \u0438\u0433\u0440\u043E\u043A\u043E\u0432"]],
    ["Seat already taken", ["Yer art\u0131q tutulub", "Yer dolu", "\u041C\u0435\u0441\u0442\u043E \u0437\u0430\u043D\u044F\u0442\u043E"]],
    ["Room closed", ["Otaq ba\u011Flan\u0131b", "Oda kapand\u0131", "\u041A\u043E\u043C\u043D\u0430\u0442\u0430 \u0437\u0430\u043A\u0440\u044B\u0442\u0430"]],
    ["Send the invitation to a friend on the same Wi-Fi.", ["D\u0259v\u0259ti eyni Wi-Fi \u015F\u0259b\u0259k\u0259sind\u0259ki dostunuza g\xF6nd\u0259rin.", "Daveti ayn\u0131 Wi-Fi a\u011F\u0131na ba\u011Fl\u0131 arkada\u015F\u0131n\u0131za g\xF6nderin.", "\u041E\u0442\u043F\u0440\u0430\u0432\u044C\u0442\u0435 \u043F\u0440\u0438\u0433\u043B\u0430\u0448\u0435\u043D\u0438\u0435 \u0434\u0440\u0443\u0433\u0443 \u0432 \u0442\u043E\u0439 \u0436\u0435 \u0441\u0435\u0442\u0438 Wi-Fi."]],
    ["You play White", ["A\u011Flarla oynay\u0131rs\u0131n\u0131z", "Beyazlarla oynuyorsunuz", "\u0412\u044B \u0438\u0433\u0440\u0430\u0435\u0442\u0435 \u0431\u0435\u043B\u044B\u043C\u0438"]],
    ["You play Black", ["Qaralarla oynay\u0131rs\u0131n\u0131z", "Siyahlarla oynuyorsunuz", "\u0412\u044B \u0438\u0433\u0440\u0430\u0435\u0442\u0435 \u0447\u0451\u0440\u043D\u044B\u043C\u0438"]],
    ["Rookie", ["Yeni ba\u015Flayan", "Yeni ba\u015Flayan", "\u0414\u0435\u0431\u044E\u0442\u0430\u043D\u0442"]],
    ["Novice", ["Ba\u015Flan\u011F\u0131c", "Ba\u015Flang\u0131\xE7", "\u041D\u043E\u0432\u0438\u0447\u043E\u043A"]],
    ["Casual", ["H\u0259v\u0259skar", "Amat\xF6r", "\u041B\u044E\u0431\u0438\u0442\u0435\u043B\u044C"]],
    ["Club", ["Klub oyun\xE7usu", "Kul\xFCp oyuncusu", "\u041A\u043B\u0443\u0431\u043D\u044B\u0439"]],
    ["Skilled", ["Bacar\u0131ql\u0131", "Becerikli", "\u0423\u043C\u0435\u043B\u044B\u0439"]],
    ["Advanced", ["T\u0259cr\xFCb\u0259li", "\u0130leri", "\u041F\u0440\u043E\u0434\u0432\u0438\u043D\u0443\u0442\u044B\u0439"]],
    ["Expert", ["Ekspert", "Uzman", "\u042D\u043A\u0441\u043F\u0435\u0440\u0442"]],
    ["Master", ["Usta", "Usta", "\u041C\u0430\u0441\u0442\u0435\u0440"]],
    ["Elite", ["Elit", "Elit", "\u042D\u043B\u0438\u0442\u0430"]],
    ["Maximum", ["Maksimum", "En y\xFCksek", "\u041C\u0430\u043A\u0441\u0438\u043C\u0443\u043C"]],
    ["Lv", ["S\u0259v.", "Sv.", "\u0423\u0440."]],
    ["Level", ["S\u0259viyy\u0259", "Seviye", "\u0423\u0440\u043E\u0432\u0435\u043D\u044C"]],
    ["Computer level", ["Komp\xFCterin s\u0259viyy\u0259si", "Bilgisayar seviyesi", "\u0423\u0440\u043E\u0432\u0435\u043D\u044C \u043A\u043E\u043C\u043F\u044C\u044E\u0442\u0435\u0440\u0430"]],
    ["Apply", ["T\u0259tbiq et", "Uygula", "\u041F\u0440\u0438\u043C\u0435\u043D\u0438\u0442\u044C"]],
    ["Make your first move", ["\u0130lk gedi\u015Finizi edin", "\u0130lk hamlenizi yap\u0131n", "\u0421\u0434\u0435\u043B\u0430\u0439\u0442\u0435 \u043F\u0435\u0440\u0432\u044B\u0439 \u0445\u043E\u0434"]],
    ["White to move", ["Gedi\u015F a\u011Flar\u0131nd\u0131r", "S\u0131ra beyazda", "\u0425\u043E\u0434 \u0431\u0435\u043B\u044B\u0445"]],
    ["Black to move", ["Gedi\u015F qaralar\u0131nd\u0131r", "S\u0131ra siyahta", "\u0425\u043E\u0434 \u0447\u0451\u0440\u043D\u044B\u0445"]],
    ["Thinking\u2026", ["D\xFC\u015F\xFCn\xFCr\u2026", "D\xFC\u015F\xFCn\xFCyor\u2026", "\u0414\u0443\u043C\u0430\u0435\u0442\u2026"]],
    ["Paused", ["Fasil\u0259", "Duraklat\u0131ld\u0131", "\u041F\u0430\u0443\u0437\u0430"]],
    ["Check", ["\u015Eah", "\u015Eah", "\u0428\u0430\u0445"]],
    ["Checkmate", ["Mat", "Mat", "\u041C\u0430\u0442"]],
    ["Stalemate", ["Pat", "Pat", "\u041F\u0430\u0442"]],
    ["Insufficient material", ["Mat \xFC\xE7\xFCn kifay\u0259t q\u0259d\u0259r fiqur yoxdur", "Yetersiz materyal", "\u041D\u0435\u0434\u043E\u0441\u0442\u0430\u0442\u043E\u0447\u043D\u043E \u043C\u0430\u0442\u0435\u0440\u0438\u0430\u043B\u0430"]],
    ["White wins", ["A\u011Flar qalib g\u0259ldi", "Beyaz kazand\u0131", "\u0411\u0435\u043B\u044B\u0435 \u043F\u043E\u0431\u0435\u0434\u0438\u043B\u0438"]],
    ["Black wins", ["Qaralar qalib g\u0259ldi", "Siyah kazand\u0131", "\u0427\u0451\u0440\u043D\u044B\u0435 \u043F\u043E\u0431\u0435\u0434\u0438\u043B\u0438"]],
    ["Draw", ["He\xE7-he\xE7\u0259", "Beraberlik", "\u041D\u0438\u0447\u044C\u044F"]],
    ["Resignation", ["T\u0259slim olma", "Terk", "\u0421\u0434\u0430\u0447\u0430 \u043F\u0430\u0440\u0442\u0438\u0438"]],
    ["Time expired", ["Vaxt bitdi", "S\xFCre doldu", "\u0412\u0440\u0435\u043C\u044F \u0438\u0441\u0442\u0435\u043A\u043B\u043E"]],
    ["Time expired against a lone king", ["Vaxt bitdi, r\u0259qibin yaln\u0131z \u015Fah\u0131 qald\u0131", "S\xFCre doldu, rakibin yaln\u0131zca \u015Fah\u0131 kald\u0131", "\u0412\u0440\u0435\u043C\u044F \u0438\u0441\u0442\u0435\u043A\u043B\u043E, \u0443 \u0441\u043E\u043F\u0435\u0440\u043D\u0438\u043A\u0430 \u043E\u0441\u0442\u0430\u043B\u0441\u044F \u0442\u043E\u043B\u044C\u043A\u043E \u043A\u043E\u0440\u043E\u043B\u044C"]],
    ["Agreement", ["Qar\u015F\u0131l\u0131ql\u0131 raz\u0131l\u0131q", "Anla\u015Fma", "\u041F\u043E \u0441\u043E\u0433\u043B\u0430\u0448\u0435\u043D\u0438\u044E"]],
    ["Threefold repetition", ["M\xF6vqe \xFC\xE7 d\u0259f\u0259 t\u0259krarland\u0131", "\xDC\xE7 kez konum tekrar\u0131", "\u0422\u0440\u043E\u0435\u043A\u0440\u0430\u0442\u043D\u043E\u0435 \u043F\u043E\u0432\u0442\u043E\u0440\u0435\u043D\u0438\u0435"]],
    ["Fifty-move rule", ["50 gedi\u015F qaydas\u0131", "50 hamle kural\u0131", "\u041F\u0440\u0430\u0432\u0438\u043B\u043E 50 \u0445\u043E\u0434\u043E\u0432"]],
    ["Fivefold repetition", ["M\xF6vqe be\u015F d\u0259f\u0259 t\u0259krarland\u0131", "Be\u015F kez konum tekrar\u0131", "\u041F\u044F\u0442\u0438\u043A\u0440\u0430\u0442\u043D\u043E\u0435 \u043F\u043E\u0432\u0442\u043E\u0440\u0435\u043D\u0438\u0435"]],
    ["Seventy-five-move rule", ["75 gedi\u015F qaydas\u0131", "75 hamle kural\u0131", "\u041F\u0440\u0430\u0432\u0438\u043B\u043E 75 \u0445\u043E\u0434\u043E\u0432"]],
    ["Game ended", ["Partiya bitdi", "Oyun bitti", "\u041F\u0430\u0440\u0442\u0438\u044F \u043E\u043A\u043E\u043D\u0447\u0435\u043D\u0430"]],
    ["Result unavailable", ["N\u0259tic\u0259 m\u0259lum deyil", "Sonu\xE7 al\u0131namad\u0131", "\u0420\u0435\u0437\u0443\u043B\u044C\u0442\u0430\u0442 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D"]],
    ["Review board", ["Taxtaya bax", "Tahtay\u0131 incele", "\u041A \u0434\u043E\u0441\u043A\u0435"]],
    ["Promote pawn", ["Piyadan\u0131 d\u0259yi\u015F", "Piyon terfisi", "\u041F\u0440\u0435\u0432\u0440\u0430\u0449\u0435\u043D\u0438\u0435 \u043F\u0435\u0448\u043A\u0438"]],
    ["Pawn", ["Piyada", "Piyon", "\u041F\u0435\u0448\u043A\u0430"]],
    ["Queen", ["V\u0259zir", "Vezir", "\u0424\u0435\u0440\u0437\u044C"]],
    ["Rook", ["Top", "Kale", "\u041B\u0430\u0434\u044C\u044F"]],
    ["Bishop", ["Fil", "Fil", "\u0421\u043B\u043E\u043D"]],
    ["Knight", ["At", "At", "\u041A\u043E\u043D\u044C"]],
    ["Captured", ["G\xF6t\xFCr\xFCl\u0259n fiqur", "Al\u0131nan ta\u015F", "\u0412\u0437\u044F\u0442\u0430\u044F \u0444\u0438\u0433\u0443\u0440\u0430"]],
    ["Resign game?", ["T\u0259slim olursunuz?", "Oyunu terk etmek istiyor musunuz?", "\u0421\u0434\u0430\u0442\u044C\u0441\u044F?"]],
    ["White will win by resignation.", ["T\u0259slim olsan\u0131z, a\u011Flar qalib g\u0259l\u0259c\u0259k.", "Terk ederseniz beyaz kazanacak.", "\u0415\u0441\u043B\u0438 \u0432\u044B \u0441\u0434\u0430\u0434\u0438\u0442\u0435\u0441\u044C, \u0431\u0435\u043B\u044B\u0435 \u043F\u043E\u0431\u0435\u0434\u044F\u0442."]],
    ["Black will win by resignation.", ["T\u0259slim olsan\u0131z, qaralar qalib g\u0259l\u0259c\u0259k.", "Terk ederseniz siyah kazanacak.", "\u0415\u0441\u043B\u0438 \u0432\u044B \u0441\u0434\u0430\u0434\u0438\u0442\u0435\u0441\u044C, \u0447\u0451\u0440\u043D\u044B\u0435 \u043F\u043E\u0431\u0435\u0434\u044F\u0442."]],
    ["Keep playing", ["Davam et", "Devam et", "\u041F\u0440\u043E\u0434\u043E\u043B\u0436\u0438\u0442\u044C"]],
    ["White, accept a draw?", ["A\u011Flar, he\xE7-he\xE7\u0259y\u0259 raz\u0131s\u0131n\u0131z?", "Beyaz, beraberli\u011Fi kabul ediyor musunuz?", "\u0411\u0435\u043B\u044B\u0435, \u043F\u0440\u0438\u043D\u044F\u0442\u044C \u043D\u0438\u0447\u044C\u044E?"]],
    ["Black, accept a draw?", ["Qaralar, he\xE7-he\xE7\u0259y\u0259 raz\u0131s\u0131n\u0131z?", "Siyah, beraberli\u011Fi kabul ediyor musunuz?", "\u0427\u0451\u0440\u043D\u044B\u0435, \u043F\u0440\u0438\u043D\u044F\u0442\u044C \u043D\u0438\u0447\u044C\u044E?"]],
    ["Language", ["Dil", "Dil", "\u042F\u0437\u044B\u043A"]],
    ["Board theme", ["Taxtan\u0131n m\xF6vzusu", "Tahta temas\u0131", "\u0422\u0435\u043C\u0430 \u0434\u043E\u0441\u043A\u0438"]],
    ["Pieces", ["Fiqurlar", "Ta\u015Flar", "\u0424\u0438\u0433\u0443\u0440\u044B"]],
    ["Carved", ["Oyma", "Oyma", "\u0420\u0435\u0437\u043D\u044B\u0435"]],
    ["Classic", ["Klassik", "Klasik", "\u041A\u043B\u0430\u0441\u0441\u0438\u0447\u0435\u0441\u043A\u0438\u0435"]],
    ["Silhouette", ["Siluet", "Siluet", "\u0421\u0438\u043B\u0443\u044D\u0442\u044B"]],
    ["Pewter", ["Qalay", "Kalay", "\u041E\u043B\u043E\u0432\u044F\u043D\u043D\u044B\u0435"]],
    ["Walnut", ["Qoz", "Ceviz", "\u041E\u0440\u0435\u0445"]],
    ["Maple", ["A\u011Fcaqay\u0131n", "Ak\xE7aa\u011Fa\xE7", "\u041A\u043B\u0451\u043D"]],
    ["Rosewood", ["Palisandr", "Pelesenk", "\u041F\u0430\u043B\u0438\u0441\u0430\u043D\u0434\u0440"]],
    ["Olive", ["Zeytun", "Zeytin", "\u041E\u043B\u0438\u0432\u0430"]],
    ["Ebony", ["Abanoz", "Abanoz", "\u042D\u0431\u0435\u043D"]],
    ["Cherry", ["Gilas", "Kiraz", "\u0412\u0438\u0448\u043D\u044F"]],
    ["Teak", ["Tik a\u011Fac\u0131", "Tik a\u011Fac\u0131", "\u0422\u0438\u043A"]],
    ["Carrara", ["Karrara", "Carrara", "\u041A\u0430\u0440\u0440\u0430\u0440\u0430"]],
    ["Onyx", ["Oniks", "Oniks", "\u041E\u043D\u0438\u043A\u0441"]],
    ["Midnight", ["Gec\u0259 yar\u0131s\u0131", "Gece yar\u0131s\u0131", "\u041F\u043E\u043B\u043D\u043E\u0447\u044C"]],
    ["Forest", ["Me\u015F\u0259", "Orman", "\u041B\u0435\u0441"]],
    ["Glacier", ["Buzlaq", "Buzul", "\u041B\u0435\u0434\u043D\u0438\u043A"]],
    ["Lilac", ["Yas\u0259m\u0259n", "Leylak", "\u0421\u0438\u0440\u0435\u043D\u044C"]],
    ["Sound pack", ["S\u0259s d\u0259sti", "Ses paketi", "\u041D\u0430\u0431\u043E\u0440 \u0437\u0432\u0443\u043A\u043E\u0432"]],
    ["Wood", ["Taxta", "Ah\u015Fap", "\u0414\u0435\u0440\u0435\u0432\u043E"]],
    ["Felt", ["Ke\xE7\u0259", "Ke\xE7e", "\u0412\u043E\u0439\u043B\u043E\u043A"]],
    ["Original", ["Orijinal", "\xD6zg\xFCn", "\u041E\u0440\u0438\u0433\u0438\u043D\u0430\u043B"]],
    ["Sound volume", ["S\u0259s s\u0259viyy\u0259si", "Ses d\xFCzeyi", "\u0413\u0440\u043E\u043C\u043A\u043E\u0441\u0442\u044C"]],
    ["Individual volumes", ["Ayr\u0131-ayr\u0131 s\u0259sl\u0259rin s\u0259viyy\u0259si", "Her sesin d\xFCzeyi", "\u0413\u0440\u043E\u043C\u043A\u043E\u0441\u0442\u044C \u043E\u0442\u0434\u0435\u043B\u044C\u043D\u044B\u0445 \u0437\u0432\u0443\u043A\u043E\u0432"]],
    ["Move", ["Gedi\u015F", "Hamle", "\u0425\u043E\u0434"]],
    ["Capture", ["Fiqurun g\xF6t\xFCr\xFClm\u0259si", "Ta\u015F alma", "\u0412\u0437\u044F\u0442\u0438\u0435"]],
    ["Game end", ["Partiyan\u0131n sonu", "Oyun sonu", "\u041A\u043E\u043D\u0435\u0446 \u043F\u0430\u0440\u0442\u0438\u0438"]],
    ["Low time", ["Vaxt azal\u0131r", "S\xFCre azal\u0131yor", "\u041D\u0435\u0445\u0432\u0430\u0442\u043A\u0430 \u0432\u0440\u0435\u043C\u0435\u043D\u0438"]],
    ["Start", ["Ba\u015Flan\u011F\u0131c", "Ba\u015Flang\u0131\xE7", "\u041D\u0430\u0447\u0430\u043B\u043E"]],
    ["Clock", ["Saat", "Saat", "\u0427\u0430\u0441\u044B"]],
    ["Clock ticking", ["Saat\u0131n t\u0131qq\u0131lt\u0131s\u0131", "Saatin tik tak sesi", "\u0422\u0438\u043A\u0430\u043D\u044C\u0435 \u0447\u0430\u0441\u043E\u0432"]],
    ["Ten-second warning", ["10 saniy\u0259 qalanda x\u0259b\u0259rdarl\u0131q et", "10 saniye kala uyar", "\u041F\u0440\u0435\u0434\u0443\u043F\u0440\u0435\u0436\u0434\u0430\u0442\u044C \u0437\u0430 10 \u0441\u0435\u043A\u0443\u043D\u0434"]],
    ["Allow premoves", ["\xD6nc\u0259d\u0259n gedi\u015F etm\u0259y\u0259 icaz\u0259 ver", "\xD6n hamlelere izin ver", "\u0420\u0430\u0437\u0440\u0435\u0448\u0438\u0442\u044C \u043F\u0440\u0435\u0434\u0445\u043E\u0434\u044B"]],
    ["Wood grain on wooden boards", ["Taxtan\u0131n a\u011Fac nax\u0131\u015F\u0131n\u0131 g\xF6st\u0259r", "Ah\u015Fap dokusunu g\xF6ster", "\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u0442\u0435\u043A\u0441\u0442\u0443\u0440\u0443 \u0434\u0435\u0440\u0435\u0432\u0430"]],
    ["Coordinates", ["Koordinatlar", "Koordinatlar", "\u041A\u043E\u043E\u0440\u0434\u0438\u043D\u0430\u0442\u044B"]],
    ["Show legal moves", ["M\xFCmk\xFCn gedi\u015Fl\u0259ri g\xF6st\u0259r", "Ge\xE7erli hamleleri g\xF6ster", "\u041F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0442\u044C \u0432\u043E\u0437\u043C\u043E\u0436\u043D\u044B\u0435 \u0445\u043E\u0434\u044B"]],
    ["Rotate board in pass & play", ["N\xF6vb\u0259 il\u0259 oynayark\u0259n taxtan\u0131 \xE7evir", "S\u0131rayla oynarken tahtay\u0131 \xE7evir", "\u041F\u043E\u0432\u043E\u0440\u0430\u0447\u0438\u0432\u0430\u0442\u044C \u0434\u043E\u0441\u043A\u0443 \u043F\u0440\u0438 \u0438\u0433\u0440\u0435 \u043D\u0430 \u043E\u0434\u043D\u043E\u043C \u044D\u043A\u0440\u0430\u043D\u0435"]],
    ["Up to 50 games are kept on this PC. Finished games open in review mode.", ["Bu komp\xFCterd\u0259 50-d\u0259k partiya saxlan\u0131l\u0131r. Bitmi\u015F partiyalar bax\u0131\u015F rejimind\u0259 a\xE7\u0131l\u0131r.", "Bu bilgisayarda en fazla 50 oyun saklan\u0131r. Biten oyunlar inceleme modunda a\xE7\u0131l\u0131r.", "\u041D\u0430 \u043A\u043E\u043C\u043F\u044C\u044E\u0442\u0435\u0440\u0435 \u0445\u0440\u0430\u043D\u0438\u0442\u0441\u044F \u0434\u043E 50 \u043F\u0430\u0440\u0442\u0438\u0439. \u0417\u0430\u0432\u0435\u0440\u0448\u0451\u043D\u043D\u044B\u0435 \u043F\u0430\u0440\u0442\u0438\u0438 \u043E\u0442\u043A\u0440\u044B\u0432\u0430\u044E\u0442\u0441\u044F \u0432 \u0440\u0435\u0436\u0438\u043C\u0435 \u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440\u0430."]],
    ["Import PGN", ["PGN fayl\u0131n\u0131 idxal et", "PGN i\xE7e aktar", "\u0418\u043C\u043F\u043E\u0440\u0442 PGN"]],
    ["Imported PGN", ["\u0130dxal edilmi\u015F PGN", "\u0130\xE7e aktar\u0131lan PGN", "\u0418\u043C\u043F\u043E\u0440\u0442 \u0438\u0437 PGN"]],
    ["Play a move to save your first game.", ["\u0130lk partiyan\u0131z\u0131 saxlamaq \xFC\xE7\xFCn gedi\u015F edin.", "\u0130lk oyununuzu kaydetmek i\xE7in bir hamle yap\u0131n.", "\u0421\u0434\u0435\u043B\u0430\u0439\u0442\u0435 \u0445\u043E\u0434, \u0447\u0442\u043E\u0431\u044B \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u043F\u0435\u0440\u0432\u0443\u044E \u043F\u0430\u0440\u0442\u0438\u044E."]],
    ["Unfinished", ["Yar\u0131m\xE7\u0131q", "Tamamlanmad\u0131", "\u041D\u0435 \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u0430"]],
    ["Saved position", ["Saxlanm\u0131\u015F m\xF6vqe", "Kay\u0131tl\u0131 konum", "\u0421\u043E\u0445\u0440\u0430\u043D\u0451\u043D\u043D\u0430\u044F \u043F\u043E\u0437\u0438\u0446\u0438\u044F"]],
    ["Resume", ["Davam et", "Devam et", "\u041F\u0440\u043E\u0434\u043E\u043B\u0436\u0438\u0442\u044C"]],
    ["Review", ["Bax\u0131\u015F", "\u0130ncele", "\u041F\u0440\u043E\u0441\u043C\u043E\u0442\u0440"]],
    ["Finish this LAN game before opening another.", ["Ba\u015Fqa partiya a\xE7mazdan \u0259vv\u0259l \u015F\u0259b\u0259k\u0259 oyununu bitirin.", "Ba\u015Fka bir oyun a\xE7madan \xF6nce a\u011F oyununu bitirin.", "\u041F\u0440\u0435\u0436\u0434\u0435 \u0447\u0435\u043C \u043E\u0442\u043A\u0440\u044B\u0442\u044C \u0434\u0440\u0443\u0433\u0443\u044E \u043F\u0430\u0440\u0442\u0438\u044E, \u0437\u0430\u0432\u0435\u0440\u0448\u0438\u0442\u0435 \u0441\u0435\u0442\u0435\u0432\u0443\u044E \u0438\u0433\u0440\u0443."]],
    ["Select one PGN under 250 KB.", ["250 KB-dan ki\xE7ik bir PGN fayl\u0131 se\xE7in.", "250 KB\u2019tan k\xFC\xE7\xFCk bir PGN dosyas\u0131 se\xE7in.", "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u043E\u0434\u0438\u043D PGN-\u0444\u0430\u0439\u043B \u0440\u0430\u0437\u043C\u0435\u0440\u043E\u043C \u0434\u043E 250 \u041A\u0411."]],
    ["Import one game at a time.", ["H\u0259r d\u0259f\u0259 yaln\u0131z bir partiya idxal edin.", "Her seferinde tek bir oyun i\xE7e aktar\u0131n.", "\u0418\u043C\u043F\u043E\u0440\u0442\u0438\u0440\u0443\u0439\u0442\u0435 \u043F\u043E \u043E\u0434\u043D\u043E\u0439 \u043F\u0430\u0440\u0442\u0438\u0438."]],
    ["Invalid PGN. Check the headers and move notation.", ["PGN fayl\u0131nda x\u0259ta var. Ba\u015Fl\u0131qlar\u0131 v\u0259 gedi\u015Fl\u0259rin yaz\u0131l\u0131\u015F\u0131n\u0131 yoxlay\u0131n.", "Ge\xE7ersiz PGN. Ba\u015Fl\u0131klar\u0131 ve hamle yaz\u0131m\u0131n\u0131 kontrol edin.", "\u041E\u0448\u0438\u0431\u043A\u0430 PGN. \u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043A\u0438 \u0438 \u0437\u0430\u043F\u0438\u0441\u044C \u0445\u043E\u0434\u043E\u0432."]],
    ["Use a game with 1\u20131,000 half-moves.", ["1\u20131000 yar\u0131mgedi\u015Fd\u0259n ibar\u0259t partiya se\xE7in.", "1\u20131000 yar\u0131m hamle i\xE7eren bir oyun se\xE7in.", "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \u043F\u0430\u0440\u0442\u0438\u044E \u043E\u0442 1 \u0434\u043E 1000 \u043F\u043E\u043B\u0443\u0445\u043E\u0434\u043E\u0432."]],
    ["Use a PGN starting from the standard opening position.", ["Standart ba\u015Flan\u011F\u0131c m\xF6vqeyind\u0259n ba\u015Flayan PGN fayl\u0131 se\xE7in.", "Standart ba\u015Flang\u0131\xE7 konumundan ba\u015Flayan bir PGN se\xE7in.", "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435 PGN \u0441\u043E \u0441\u0442\u0430\u043D\u0434\u0430\u0440\u0442\u043D\u043E\u0439 \u043D\u0430\u0447\u0430\u043B\u044C\u043D\u043E\u0439 \u043F\u043E\u0437\u0438\u0446\u0438\u0435\u0439."]],
    ["Local saves unavailable", ["Yerli yadda\u015Fa giri\u015F yoxdur", "Yerel kay\u0131tlara eri\u015Filemiyor", "\u041B\u043E\u043A\u0430\u043B\u044C\u043D\u044B\u0435 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u0438\u044F \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B"]],
    ["Could not save to this PC", ["Bu komp\xFCterd\u0259 saxlamaq m\xFCmk\xFCn olmad\u0131", "Bu bilgisayara kaydedilemedi", "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u043D\u0430 \u044D\u0442\u043E\u043C \u043A\u043E\u043C\u043F\u044C\u044E\u0442\u0435\u0440\u0435"]],
    ["Resumed your last game", ["Son partiyan\u0131z b\u0259rpa edildi", "Son oyununuz devam ediyor", "\u041F\u043E\u0441\u043B\u0435\u0434\u043D\u044F\u044F \u043F\u0430\u0440\u0442\u0438\u044F \u043F\u0440\u043E\u0434\u043E\u043B\u0436\u0435\u043D\u0430"]],
    ["Saved game could not be restored. Started a new game.", ["Saxlanm\u0131\u015F partiya b\u0259rpa edilm\u0259di. Yeni partiya ba\u015Flad\u0131.", "Kay\u0131tl\u0131 oyun geri y\xFCklenemedi. Yeni bir oyun ba\u015Flad\u0131.", "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u043F\u0430\u0440\u0442\u0438\u044E. \u041D\u0430\u0447\u0430\u0442\u0430 \u043D\u043E\u0432\u0430\u044F \u0438\u0433\u0440\u0430."]],
    ["Restart the app to close the room.", ["Ota\u011F\u0131 ba\u011Flamaq \xFC\xE7\xFCn t\u0259tbiqi yenid\u0259n ba\u015Flad\u0131n.", "Oday\u0131 kapatmak i\xE7in uygulamay\u0131 yeniden ba\u015Flat\u0131n.", "\u0427\u0442\u043E\u0431\u044B \u0437\u0430\u043A\u0440\u044B\u0442\u044C \u043A\u043E\u043C\u043D\u0430\u0442\u0443, \u043F\u0435\u0440\u0435\u0437\u0430\u043F\u0443\u0441\u0442\u0438\u0442\u0435 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0435."]],
    ["Engine unavailable. Played a random legal move.", ["M\xFCh\u0259rrik i\u015Fl\u0259mir. M\xFCmk\xFCn gedi\u015Fl\u0259rd\u0259n biri t\u0259sad\xFCfi se\xE7ildi.", "Motor kullan\u0131lam\u0131yor. Rastgele bir ge\xE7erli hamle yap\u0131ld\u0131.", "\u0414\u0432\u0438\u0436\u043E\u043A \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D. \u0421\u0434\u0435\u043B\u0430\u043D \u0441\u043B\u0443\u0447\u0430\u0439\u043D\u044B\u0439 \u0434\u043E\u043F\u0443\u0441\u0442\u0438\u043C\u044B\u0439 \u0445\u043E\u0434."]],
    ["The engine could not find a hint.", ["M\xFCh\u0259rrik ipucu tapa bilm\u0259di.", "Motor ipucu bulamad\u0131.", "\u0414\u0432\u0438\u0436\u043E\u043A \u043D\u0435 \u0441\u043C\u043E\u0433 \u043D\u0430\u0439\u0442\u0438 \u043F\u043E\u0434\u0441\u043A\u0430\u0437\u043A\u0443."]],
    ["Try", ["S\u0131nay\u0131n", "Deneyin", "\u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435"]],
    ["Stockfish considers draws after move 10.", ["Stockfish he\xE7-he\xE7\u0259 t\u0259klifin\u0259 10-cu gedi\u015Fd\u0259n sonra bax\u0131r.", "Stockfish beraberlik tekliflerini 10. hamleden sonra de\u011Ferlendirir.", "Stockfish \u0440\u0430\u0441\u0441\u043C\u0430\u0442\u0440\u0438\u0432\u0430\u0435\u0442 \u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u0438\u044F \u043D\u0438\u0447\u044C\u0435\u0439 \u043F\u043E\u0441\u043B\u0435 10-\u0433\u043E \u0445\u043E\u0434\u0430."]],
    ["Stockfish declined the draw.", ["Stockfish he\xE7-he\xE7\u0259 t\u0259klifini r\u0259dd etdi.", "Stockfish beraberlik teklifini reddetti.", "Stockfish \u043E\u0442\u043A\u043B\u043E\u043D\u0438\u043B \u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u0438\u0435 \u043D\u0438\u0447\u044C\u0435\u0439."]],
    ["Draw evaluation unavailable.", ["He\xE7-he\xE7\u0259 t\u0259klifini qiym\u0259tl\u0259ndirm\u0259k m\xFCmk\xFCn deyil.", "Beraberlik teklifi de\u011Ferlendirilemiyor.", "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u043E\u0446\u0435\u043D\u0438\u0442\u044C \u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u0438\u0435 \u043D\u0438\u0447\u044C\u0435\u0439."]],
    ["Stockfish analysis unavailable. Try again.", ["Stockfish t\u0259hlili \u0259l\xE7atan deyil. Yenid\u0259n c\u0259hd edin.", "Stockfish analizi kullan\u0131lam\u0131yor. Tekrar deneyin.", "\u0410\u043D\u0430\u043B\u0438\u0437 Stockfish \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u0435\u043D. \u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0441\u043D\u043E\u0432\u0430."]],
    ["Best", ["\u018Fn yax\u015F\u0131", "En iyi", "\u041B\u0443\u0447\u0448\u0438\u0439 \u0445\u043E\u0434"]],
    ["Good", ["Yax\u015F\u0131", "\u0130yi", "\u0425\u043E\u0440\u043E\u0448\u0438\u0439 \u0445\u043E\u0434"]],
    ["Inaccuracy", ["Qeyri-d\u0259qiqlik", "\u0130sabetsizlik", "\u041D\u0435\u0442\u043E\u0447\u043D\u043E\u0441\u0442\u044C"]],
    ["Mistake", ["S\u0259hv", "Hata", "\u041E\u0448\u0438\u0431\u043A\u0430"]],
    ["Blunder", ["Kobud s\u0259hv", "B\xFCy\xFCk hata", "\u0417\u0435\u0432\u043E\u043A"]],
    ["Complete", ["Haz\u0131rd\u0131r", "Tamamland\u0131", "\u0413\u043E\u0442\u043E\u0432\u043E"]],
    ["Live \xB7 White\u2019s view", ["Canl\u0131 \xB7 A\u011Flar\u0131n bax\u0131\u015F\u0131ndan", "Canl\u0131 \xB7 Beyaz a\xE7\u0131s\u0131ndan", "\u0412 \u0438\u0433\u0440\u0435 \xB7 \u0417\u0430 \u0431\u0435\u043B\u044B\u0445"]],
    ["Evaluating\u2026", ["Qiym\u0259tl\u0259ndirilir\u2026", "De\u011Ferlendiriliyor\u2026", "\u041E\u0446\u0435\u043D\u043A\u0430\u2026"]],
    ["Position after {move}", ["{move} gedi\u015Find\u0259n sonrak\u0131 m\xF6vqe", "{move} sonras\u0131 konum", "\u041F\u043E\u0437\u0438\u0446\u0438\u044F \u043F\u043E\u0441\u043B\u0435 {move}"]],
    ["Best was", ["\u018Fn yax\u015F\u0131 gedi\u015F", "En iyi hamle", "\u041B\u0443\u0447\u0448\u0438\u0439 \u0445\u043E\u0434"]],
    ["Best move", ["\u018Fn yax\u015F\u0131 gedi\u015F", "En iyi hamle", "\u041B\u0443\u0447\u0448\u0438\u0439 \u0445\u043E\u0434"]],
    ["Accuracy", ["D\u0259qiqlik", "Do\u011Fruluk", "\u0422\u043E\u0447\u043D\u043E\u0441\u0442\u044C"]],
    ["Estimated from average move quality", ["Gedi\u015Fl\u0259rin orta keyfiyy\u0259tin\u0259 \u0259saslanan t\u0259xmini g\xF6st\u0259rici", "Ortalama hamle kalitesine dayal\u0131 tahmin", "\u041E\u0446\u0435\u043D\u043A\u0430 \u043F\u043E \u0441\u0440\u0435\u0434\u043D\u0435\u043C\u0443 \u043A\u0430\u0447\u0435\u0441\u0442\u0432\u0443 \u0445\u043E\u0434\u043E\u0432"]],
    ["Jump to move", ["Gedi\u015F\u0259 ke\xE7", "Hamleye git", "\u041F\u0435\u0440\u0435\u0439\u0442\u0438 \u043A \u0445\u043E\u0434\u0443"]],
    ["Playing", ["Oyun", "Oynan\u0131\u015F", "\u041A\u0430\u043A \u0438\u0433\u0440\u0430\u0442\u044C"]],
    ["Shortcuts", ["Q\u0131sayol d\xFCym\u0259l\u0259ri", "K\u0131sayollar", "\u0413\u043E\u0440\u044F\u0447\u0438\u0435 \u043A\u043B\u0430\u0432\u0438\u0448\u0438"]],
    ["Analysis", ["T\u0259hlil", "Analiz", "\u0410\u043D\u0430\u043B\u0438\u0437"]],
    ["Multiplayer", ["\u0130ki n\u0259f\u0259rlik oyun", "\u0130ki ki\u015Filik oyun", "\u0418\u0433\u0440\u0430 \u0432\u0434\u0432\u043E\u0451\u043C"]],
    ["Open source \xB7 v2.8.1", ["A\xE7\u0131q m\u0259nb\u0259 kodu \xB7 v2.8.1", "A\xE7\u0131k kaynak \xB7 v2.8.1", "\u041E\u0442\u043A\u0440\u044B\u0442\u044B\u0439 \u0438\u0441\u0445\u043E\u0434\u043D\u044B\u0439 \u043A\u043E\u0434 \xB7 v2.8.1"]],
    ["Source code and licenses", ["M\u0259nb\u0259 kodu v\u0259 lisenziyalar", "Kaynak kodu ve lisanslar", "\u0418\u0441\u0445\u043E\u0434\u043D\u044B\u0439 \u043A\u043E\u0434 \u0438 \u043B\u0438\u0446\u0435\u043D\u0437\u0438\u0438"]],
    ["Click or drag a piece to move it. Castle by moving the king two squares. Right-drag to draw an arrow or right-click to mark a square.", ["Gedi\u015F etm\u0259k \xFC\xE7\xFCn fiqura, sonra xanaya klikl\u0259yin v\u0259 ya fiquru s\xFCr\xFC\u015Fd\xFCr\xFCn. Qalaqurma \xFC\xE7\xFCn \u015Fah\u0131 iki xana h\u0259r\u0259k\u0259t etdirin. Ox \xE7\u0259km\u0259k \xFC\xE7\xFCn si\xE7an\u0131n sa\u011F d\xFCym\u0259sini bas\u0131l\u0131 saxlay\u0131b s\xFCr\xFC\u015Fd\xFCr\xFCn. Xanan\u0131 i\u015Far\u0259l\u0259m\u0259k \xFC\xE7\xFCn \xFCz\u0259rin\u0259 sa\u011F d\xFCym\u0259 il\u0259 klikl\u0259yin.", "Hamle yapmak i\xE7in ta\u015Fa ve ard\u0131ndan kareye t\u0131klay\u0131n veya ta\u015F\u0131 s\xFCr\xFCkleyin. Rok yapmak i\xE7in \u015Fah\u0131 iki kare hareket ettirin. Ok \xE7izmek i\xE7in sa\u011F tu\u015Fla s\xFCr\xFCkleyin, kareyi i\u015Faretlemek i\xE7in sa\u011F t\u0131klay\u0131n.", "\u041D\u0430\u0436\u043C\u0438\u0442\u0435 \u043D\u0430 \u0444\u0438\u0433\u0443\u0440\u0443, \u0437\u0430\u0442\u0435\u043C \u043D\u0430 \u043F\u043E\u043B\u0435 \u0438\u043B\u0438 \u043F\u0435\u0440\u0435\u0442\u0430\u0449\u0438\u0442\u0435 \u0435\u0451. \u0414\u043B\u044F \u0440\u043E\u043A\u0438\u0440\u043E\u0432\u043A\u0438 \u043F\u0435\u0440\u0435\u043C\u0435\u0441\u0442\u0438\u0442\u0435 \u043A\u043E\u0440\u043E\u043B\u044F \u043D\u0430 \u0434\u0432\u0430 \u043F\u043E\u043B\u044F. \u0427\u0442\u043E\u0431\u044B \u043D\u0430\u0440\u0438\u0441\u043E\u0432\u0430\u0442\u044C \u0441\u0442\u0440\u0435\u043B\u043A\u0443, \u043F\u0440\u043E\u0442\u044F\u043D\u0438\u0442\u0435 \u043C\u044B\u0448\u044C \u0441 \u0437\u0430\u0436\u0430\u0442\u043E\u0439 \u043F\u0440\u0430\u0432\u043E\u0439 \u043A\u043D\u043E\u043F\u043A\u043E\u0439. \u041F\u0440\u0430\u0432\u044B\u0439 \u0449\u0435\u043B\u0447\u043E\u043A \u043E\u0442\u043C\u0435\u0447\u0430\u0435\u0442 \u043F\u043E\u043B\u0435."]],
    ["F11 toggles fullscreen. P pauses the computer game. Queue a move on your opponent\u2019s turn and press Escape to cancel. B toggles focus mode, F flips the board, U takes back a move and H gives a hint. Use \u2190 and \u2192 to review, then End to return to play. Clocks start after White\u2019s first move and run during review.", ["F11 tam ekran rejimini d\u0259yi\u015Fir. P komp\xFCterl\u0259 oyuna fasil\u0259 verir. R\u0259qibin n\xF6vb\u0259sind\u0259 gedi\u015Fi \u0259vv\u0259lc\u0259d\u0259n se\xE7\u0259, Esc il\u0259 l\u0259\u011Fv ed\u0259 bil\u0259rsiniz. B diqq\u0259t rejimini d\u0259yi\u015Fir, F taxtan\u0131 \xE7evirir, U gedi\u015Fi geri al\u0131r, H ipucu verir. \u2190 v\u0259 \u2192 il\u0259 gedi\u015Fl\u0259r\u0259 bax\u0131n, End il\u0259 oyuna qay\u0131d\u0131n. Saat a\u011Flar\u0131n ilk gedi\u015Find\u0259n sonra i\u015F\u0259 d\xFC\u015F\xFCr v\u0259 bax\u0131\u015F zaman\u0131 dayanm\u0131r.", "F11 tam ekran\u0131 a\xE7\u0131p kapat\u0131r. P bilgisayara kar\u015F\u0131 oyunu duraklat\u0131r. Rakibinizin s\u0131ras\u0131nda \xF6n hamle yapabilir, Esc ile iptal edebilirsiniz. B odak modunu de\u011Fi\u015Ftirir, F tahtay\u0131 \xE7evirir, U hamleyi geri al\u0131r, H ipucu verir. \u2190 ve \u2192 ile hamleleri inceleyin, End ile oyuna d\xF6n\xFCn. Saat beyaz\u0131n ilk hamlesinden sonra ba\u015Flar ve inceleme s\u0131ras\u0131nda durmaz.", "F11 \u043F\u0435\u0440\u0435\u043A\u043B\u044E\u0447\u0430\u0435\u0442 \u043F\u043E\u043B\u043D\u043E\u044D\u043A\u0440\u0430\u043D\u043D\u044B\u0439 \u0440\u0435\u0436\u0438\u043C. P \u0441\u0442\u0430\u0432\u0438\u0442 \u0438\u0433\u0440\u0443 \u0441 \u043A\u043E\u043C\u043F\u044C\u044E\u0442\u0435\u0440\u043E\u043C \u043D\u0430 \u043F\u0430\u0443\u0437\u0443. \u041D\u0430 \u0445\u043E\u0434\u0443 \u0441\u043E\u043F\u0435\u0440\u043D\u0438\u043A\u0430 \u043C\u043E\u0436\u043D\u043E \u0441\u0434\u0435\u043B\u0430\u0442\u044C \u043F\u0440\u0435\u0434\u0445\u043E\u0434, \u0430 \u043A\u043B\u0430\u0432\u0438\u0448\u0435\u0439 Esc \u043E\u0442\u043C\u0435\u043D\u0438\u0442\u044C \u0435\u0433\u043E. B \u0432\u043A\u043B\u044E\u0447\u0430\u0435\u0442 \u0440\u0435\u0436\u0438\u043C \u0444\u043E\u043A\u0443\u0441\u0430, F \u0440\u0430\u0437\u0432\u043E\u0440\u0430\u0447\u0438\u0432\u0430\u0435\u0442 \u0434\u043E\u0441\u043A\u0443, U \u043E\u0442\u043C\u0435\u043D\u044F\u0435\u0442 \u0445\u043E\u0434, H \u0434\u0430\u0451\u0442 \u043F\u043E\u0434\u0441\u043A\u0430\u0437\u043A\u0443. \u0414\u043B\u044F \u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440\u0430 \u0438\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439\u0442\u0435 \u2190 \u0438 \u2192, \u0434\u043B\u044F \u0432\u043E\u0437\u0432\u0440\u0430\u0442\u0430 \u043A \u0438\u0433\u0440\u0435 \u043D\u0430\u0436\u043C\u0438\u0442\u0435 End. \u0427\u0430\u0441\u044B \u0438\u0434\u0443\u0442 \u0441 \u043F\u0435\u0440\u0432\u043E\u0433\u043E \u0445\u043E\u0434\u0430 \u0431\u0435\u043B\u044B\u0445 \u0438 \u043D\u0435 \u043E\u0441\u0442\u0430\u043D\u0430\u0432\u043B\u0438\u0432\u0430\u044E\u0442\u0441\u044F \u043F\u0440\u0438 \u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440\u0435."]],
    ["Evaluate shows the position from White\u2019s perspective. After play, choose Analyze game. Click a count to cycle through those moves or the best move to see it on the board. Accuracy estimates how well you preserved your winning chances. Import a PGN or search Chess.com and Lichess by username in My games.", ["\u201CQiym\u0259tl\u0259ndir\u201D m\xF6vqeyi a\u011Flar\u0131n bax\u0131\u015F\u0131ndan g\xF6st\u0259rir. Oyundan sonra \u201CPartiyan\u0131 t\u0259hlil et\u201D d\xFCym\u0259sini se\xE7in. Eyni kateqoriyadak\u0131 gedi\u015Fl\u0259r\u0259 n\xF6vb\u0259 il\u0259 baxmaq \xFC\xE7\xFCn say\u0131n \xFCz\u0259rin\u0259 klikl\u0259yin. \u018Fn yax\u015F\u0131 gedi\u015Fi taxtada g\xF6rm\u0259k \xFC\xE7\xFCn onu se\xE7in. D\u0259qiqlik q\u0259l\u0259b\u0259 \u015Fans\u0131n\u0131z\u0131 n\u0259 d\u0259r\u0259c\u0259d\u0259 qorudu\u011Funuzu t\u0259xmini g\xF6st\u0259rir. \u201CPartiyalar\u0131m\u201D b\xF6lm\u0259sind\u0259 PGN fayl\u0131 idxal edin v\u0259 ya istifad\u0259\xE7i ad\u0131 il\u0259 Chess.com v\u0259 Lichess saytlar\u0131nda partiya axtar\u0131n.", "De\u011Ferlendir, konumu beyaz a\xE7\u0131s\u0131ndan g\xF6sterir. Oyun bitince Oyunu analiz et se\xE7ene\u011Fini kullan\u0131n. Ayn\u0131 t\xFCrdeki hamleleri s\u0131rayla g\xF6rmek i\xE7in say\u0131ya, en iyi hamleyi tahtada g\xF6rmek i\xE7in \xF6neriye t\u0131klay\u0131n. Do\u011Fruluk, kazanma \u015Fans\u0131n\u0131z\u0131 ne kadar korudu\u011Funuzu tahmin eder. Oyunlar\u0131m b\xF6l\xFCm\xFCnden PGN dosyas\u0131 i\xE7e aktar\u0131n veya kullan\u0131c\u0131 ad\u0131yla Chess.com ve Lichess \xFCzerinde oyun aray\u0131n.", "\xAB\u041E\u0446\u0435\u043D\u0438\u0442\u044C\xBB \u043F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0435\u0442 \u043F\u043E\u0437\u0438\u0446\u0438\u044E \u0441 \u0442\u043E\u0447\u043A\u0438 \u0437\u0440\u0435\u043D\u0438\u044F \u0431\u0435\u043B\u044B\u0445. \u041F\u043E\u0441\u043B\u0435 \u0438\u0433\u0440\u044B \u0432\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \xAB\u0410\u043D\u0430\u043B\u0438\u0437 \u043F\u0430\u0440\u0442\u0438\u0438\xBB. \u041D\u0430\u0436\u0438\u043C\u0430\u0439\u0442\u0435 \u043D\u0430 \u0447\u0438\u0441\u043B\u043E, \u0447\u0442\u043E\u0431\u044B \u043F\u0440\u043E\u0441\u043C\u043E\u0442\u0440\u0435\u0442\u044C \u0445\u043E\u0434\u044B \u044D\u0442\u043E\u0439 \u043A\u0430\u0442\u0435\u0433\u043E\u0440\u0438\u0438 \u043F\u043E \u043E\u0447\u0435\u0440\u0435\u0434\u0438. \u041D\u0430\u0436\u043C\u0438\u0442\u0435 \u043D\u0430 \u043B\u0443\u0447\u0448\u0438\u0439 \u0445\u043E\u0434, \u0447\u0442\u043E\u0431\u044B \u0443\u0432\u0438\u0434\u0435\u0442\u044C \u0435\u0433\u043E \u043D\u0430 \u0434\u043E\u0441\u043A\u0435. \u0422\u043E\u0447\u043D\u043E\u0441\u0442\u044C \u043F\u043E\u043A\u0430\u0437\u044B\u0432\u0430\u0435\u0442, \u043D\u0430\u0441\u043A\u043E\u043B\u044C\u043A\u043E \u0445\u043E\u0440\u043E\u0448\u043E \u0432\u044B \u0441\u043E\u0445\u0440\u0430\u043D\u044F\u043B\u0438 \u0448\u0430\u043D\u0441\u044B \u043D\u0430 \u043F\u043E\u0431\u0435\u0434\u0443. \u0412 \u0440\u0430\u0437\u0434\u0435\u043B\u0435 \xAB\u041C\u043E\u0438 \u043F\u0430\u0440\u0442\u0438\u0438\xBB \u043C\u043E\u0436\u043D\u043E \u0438\u043C\u043F\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C PGN \u0438\u043B\u0438 \u043D\u0430\u0439\u0442\u0438 \u043F\u0430\u0440\u0442\u0438\u0438 \u043D\u0430 Chess.com \u0438 Lichess \u043F\u043E \u0438\u043C\u0435\u043D\u0438 \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044F."]],
    ["Choose New game and select Pass & play or LAN. Hints and undo are off in LAN games. Use trusted networks only. LAN traffic is unencrypted.", ["\u201CYeni partiya\u201D b\xF6lm\u0259sind\u0259 \u201CN\xF6vb\u0259 il\u0259\u201D v\u0259 ya LAN se\xE7in. \u015E\u0259b\u0259k\u0259 oyunlar\u0131nda ipucu almaq v\u0259 gedi\u015Fi geri qaytarmaq olmur. Yaln\u0131z etibarl\u0131 \u015F\u0259b\u0259k\u0259l\u0259rd\u0259n istifad\u0259 edin. LAN trafiki \u015Fifr\u0259l\u0259nmir.", "Yeni oyun b\xF6l\xFCm\xFCnde S\u0131rayla oyna veya LAN se\xE7ene\u011Fini kullan\u0131n. A\u011F oyunlar\u0131nda ipucu ve geri alma kapal\u0131d\u0131r. Yaln\u0131zca g\xFCvenilir a\u011Flar\u0131 kullan\u0131n. LAN trafi\u011Fi \u015Fifrelenmez.", "\u0412 \u043C\u0435\u043D\u044E \xAB\u041D\u043E\u0432\u0430\u044F \u043F\u0430\u0440\u0442\u0438\u044F\xBB \u0432\u044B\u0431\u0435\u0440\u0438\u0442\u0435 \xAB\u041D\u0430 \u043E\u0434\u043D\u043E\u043C \u044D\u043A\u0440\u0430\u043D\u0435\xBB \u0438\u043B\u0438 LAN. \u0412 \u0438\u0433\u0440\u0435 \u043F\u043E \u0441\u0435\u0442\u0438 \u043D\u0435\u0442 \u043F\u043E\u0434\u0441\u043A\u0430\u0437\u043E\u043A \u0438 \u043E\u0442\u043C\u0435\u043D\u044B \u0445\u043E\u0434\u043E\u0432. \u0418\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439\u0442\u0435 \u0442\u043E\u043B\u044C\u043A\u043E \u0434\u043E\u0432\u0435\u0440\u0435\u043D\u043D\u044B\u0435 \u0441\u0435\u0442\u0438. \u0422\u0440\u0430\u0444\u0438\u043A LAN \u043D\u0435 \u0448\u0438\u0444\u0440\u0443\u0435\u0442\u0441\u044F."]],
    ["Chessground, Lila material scoring, original carved pieces, classic pieces by Colin M. L. Burnett, Lichess sounds and opening data, adapted Lila-WS history, chess.js and Stockfish.js 19, 18, 17.1 Lite. Independent of Lichess.", ["Chessground, Lila material hesablamas\u0131, orijinal oyma fiqurlar, Colin M. L. Burnettin klassik fiqurlar\u0131, Lichess s\u0259sl\u0259ri v\u0259 deb\xFCt m\u0259lumatlar\u0131, uy\u011Funla\u015Fd\u0131r\u0131lm\u0131\u015F Lila-WS tarix\xE7\u0259si, chess.js v\u0259 Stockfish.js 19, 18, 17.1 Lite. Layih\u0259 Lichess-d\u0259n m\xFCst\u0259qildir.", "Chessground, Lila materyal hesab\u0131, \xF6zg\xFCn oyma ta\u015Flar, Colin M. L. Burnett\u2019\u0131n klasik ta\u015Flar\u0131, Lichess sesleri ve a\xE7\u0131l\u0131\u015F verileri, uyarlanm\u0131\u015F Lila-WS ge\xE7mi\u015Fi, chess.js ve Stockfish.js 19, 18, 17.1 Lite. Lichess\u2019ten ba\u011F\u0131ms\u0131zd\u0131r.", "Chessground, \u043E\u0446\u0435\u043D\u043A\u0430 \u043C\u0430\u0442\u0435\u0440\u0438\u0430\u043B\u0430 Lila, \u043E\u0440\u0438\u0433\u0438\u043D\u0430\u043B\u044C\u043D\u044B\u0435 \u0440\u0435\u0437\u043D\u044B\u0435 \u0444\u0438\u0433\u0443\u0440\u044B, \u043A\u043B\u0430\u0441\u0441\u0438\u0447\u0435\u0441\u043A\u0438\u0435 \u0444\u0438\u0433\u0443\u0440\u044B \u041A\u043E\u043B\u0438\u043D\u0430 \u041C. \u041B. \u0411\u0435\u0440\u043D\u0435\u0442\u0442\u0430, \u0437\u0432\u0443\u043A\u0438 \u0438 \u0434\u0435\u0431\u044E\u0442\u044B Lichess, \u0430\u0434\u0430\u043F\u0442\u0438\u0440\u043E\u0432\u0430\u043D\u043D\u0430\u044F \u0438\u0441\u0442\u043E\u0440\u0438\u044F Lila-WS, chess.js \u0438 Stockfish.js 19, 18, 17.1 Lite. \u041F\u0440\u043E\u0435\u043A\u0442 \u043D\u0435\u0437\u0430\u0432\u0438\u0441\u0438\u043C \u043E\u0442 Lichess."]]
  ]);
  var current = "en";
  var reasons = {
    ThreefoldRepetition: "Threefold repetition",
    FivefoldRepetition: "Fivefold repetition",
    FiftyMoveRule: "Fifty-move rule",
    SeventyFiveMoveRule: "Seventy-five-move rule"
  };
  function tr(text, locale = current) {
    if (Object.hasOwn(reasons, text)) text = reasons[text];
    const index = locales.indexOf(locale);
    if (index <= 0 || !text) return text;
    const parts = /^(\d+) min(?: \+ (\d+) sec)?$/.exec(text);
    if (parts) {
      const unit = ["", "d\u0259q.", "dk.", "\u043C\u0438\u043D."][index];
      return parts[1] + " " + unit + (parts[2] ? " + " + parts[2] + ["", " san.", " sn.", " \u0441"][index] : "");
    }
    return messages.get(text)?.[index - 1] ?? text;
  }
  function moveCount(n, locale = current) {
    const ru = { one: "\u0445\u043E\u0434", few: "\u0445\u043E\u0434\u0430", many: "\u0445\u043E\u0434\u043E\u0432" };
    const unit = { az: "gedi\u015F", tr: "hamle", en: n === 1 ? "move" : "moves" };
    return n + " " + (locale === "ru" ? ru[new Intl.PluralRules("ru").select(n)] : unit[locale]);
  }
  var original = /* @__PURE__ */ new WeakMap();
  function localize(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node2; node2 = walker.nextNode(); ) {
      const key = original.get(node2) ?? node2.data.trim();
      if (!messages.has(key) && !/^\d+ min/.test(key)) continue;
      original.set(node2, key);
      const parent = node2.parentElement;
      if (parent.tagName === "OPTION" && !parent.hasAttribute("value")) parent.value = key;
      node2.data = tr(key);
    }
    for (const el of root.querySelectorAll("[title], [aria-label]")) {
      for (const attr of ["title", "aria-label"]) {
        const node2 = el.getAttributeNode(attr);
        if (!node2) continue;
        const key = original.get(node2) ?? node2.value;
        if (!messages.has(key)) continue;
        original.set(node2, key);
        node2.value = tr(key);
      }
    }
  }
  function setLocale(locale) {
    current = locales.includes(locale) ? locale : "en";
    document.documentElement.lang = current;
    window.walnut64Translate = tr;
    localize(document.body);
    document.dispatchEvent(new CustomEvent("walnut64:language"));
  }

  // src/online.js
  var errors = /* @__PURE__ */ new Map([
    ["unknown", "Player or archive not found. Check the username and month."],
    ["invalid", "Check the username and month."],
    ["limited", "Too many requests. Wait a minute and try again."],
    ["busy", "A search is already running."]
  ]);
  function describeGame(row, site, user) {
    const tag = (key) => new RegExp("^\\[" + key + ' "([^"\\r\\n]+)"\\]', "m").exec(row.pgn)?.[1];
    const white = tag("White"), black = tag("Black");
    if (![white, black].every((n) => /^[a-z0-9_-]{1,40}$/i.test(n))) return null;
    const side2 = [white, black].findIndex(
      (n) => n.toLowerCase() === user.toLowerCase()
    );
    const result2 = tag("Result");
    if (side2 < 0 || !["1-0", "0-1", "1/2-1/2"].includes(result2)) return null;
    const time = /^(\d+)(?:\+(\d+))?$/.exec(tag("TimeControl"));
    const pace2 = time && +time[1] < 86400 ? Number((Number(time[1]) / 60).toFixed(2)) + "+" + (time[2] || "0") : "";
    return { white, black, side: side2 ? "b" : "w", result: result2, pace: pace2, site };
  }
  function importOnline(row, details) {
    const record = readGame(row.pgn);
    const { white, black, side: side2, site } = details;
    return {
      ...record,
      id: row.id,
      date: row.date,
      side: side2,
      players: { white, black, site },
      result: record.result.split(" \xB7 ")[0] + " \xB7 " + site
    };
  }
  var searchPanel = [
    '<form id="onlineGames">',
    '<div class="pick"><button type="button" data-site="chess">Chess.com</button>',
    '<button type="button" data-site="lichess">Lichess</button></div>',
    '<label for="username">Username</label>',
    '<div class="searchLine"><input id="username" type="text" required maxlength="30" autocomplete="off" spellcheck="false" autocapitalize="none">',
    '<button class="primary" id="findGames">Find games</button></div>',
    '<label class="monthLine">Month (optional)<input id="gameMonth" type="month" min="2000-01"></label>',
    "<p>Search up to 25 public standard games. Only the game you choose is saved.</p>",
    '</form><div id="lookupStatus" role="status"></div><div id="results"></div>',
    '<button id="backToGames">Back to My games</button>'
  ].join("");
  function connectSearch(request, open, back, dialog2, locale) {
    const byId = (id) => document.getElementById(id);
    const form = byId("onlineGames"), status = byId("lookupStatus"), results = byId("results");
    const input = byId("username"), month = byId("gameMonth"), submit = byId("findGames");
    const providers = [...form.querySelectorAll("[data-site]")];
    let active2, pending2;
    function clear2() {
      pending2?.abort();
      pending2 = null;
      results.replaceChildren();
      status.textContent = "";
      submit.disabled = false;
    }
    function select(button) {
      clear2();
      active2 = button;
      for (const b of providers) {
        b.classList.toggle("chosen", b === active2);
        b.setAttribute("aria-pressed", String(b === active2));
      }
      input.focus();
    }
    for (const b of providers) b.onclick = () => select(b);
    select(providers[0]);
    byId("backToGames").onclick = back;
    form.oninput = clear2;
    const closed = () => {
      if (dialog2.open && form.isConnected) return;
      clear2();
      dialog2.removeEventListener("close", closed);
    };
    dialog2.addEventListener("close", closed);
    form.onsubmit = async (event) => {
      event.preventDefault();
      clear2();
      const user = input.value.trim(), site = active2.textContent;
      if (!/^[a-z0-9][a-z0-9_-]{0,29}$/i.test(user)) {
        status.textContent = tr(errors.get("invalid"));
        return;
      }
      const controller = pending2 = new AbortController();
      submit.disabled = true;
      status.textContent = tr("Finding games\u2026");
      try {
        const data = await request(
          { site: active2.dataset.site, username: user, month: month.value },
          controller.signal
        );
        if (pending2 !== controller || !dialog2.open || !form.isConnected) return;
        if (data.error) {
          status.textContent = tr(
            errors.get(data.error) || "Could not reach the chess site. Try again later."
          );
          return;
        }
        for (const row of data.games) {
          const info = describeGame(row, site, user);
          if (!info) continue;
          const div = document.createElement("div"), text = document.createElement("div");
          const details = document.createElement("small"), button = document.createElement("button");
          div.className = "archiveRow";
          text.textContent = info.white + " \u2013 " + info.black;
          details.textContent = [
            new Date(row.date).toLocaleString(locale, {
              dateStyle: "short",
              timeStyle: "short"
            }),
            info.pace,
            info.result
          ].filter(Boolean).join(" \xB7 ");
          text.append(details);
          button.textContent = tr("Analyze");
          button.onclick = () => {
            try {
              open(importOnline(row, info), row);
            } catch {
              button.disabled = true;
              details.textContent = tr("This game cannot be imported.");
            }
          };
          div.append(text, button);
          results.append(div);
        }
        status.textContent = results.childElementCount ? "" : tr("No finished standard games found. Try another month.");
      } catch {
        if (!controller.signal.aborted)
          status.textContent = tr(
            "Could not reach the chess site. Try again later."
          );
      } finally {
        if (pending2 === controller) submit.disabled = false;
      }
    };
  }

  // src/graph.js
  var graphY = (cp) => 0.5 - 0.36 * Math.atan(cp / 300) / (Math.PI / 2);
  function reviewGraph(root, jump, scoreText2) {
    const canvas = root.querySelector("canvas"), tip2 = root.querySelector("output");
    const ctx2 = canvas.getContext("2d");
    let data, hover = null;
    const pad = 6;
    function draw() {
      if (!data || root.hidden || !canvas.clientWidth) return;
      const { scores: scores2, grades: grades2, moves, cursor: cursor2 } = data;
      const width = canvas.clientWidth, height = canvas.clientHeight;
      const scale = window.devicePixelRatio || 1;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      ctx2.scale(scale, scale);
      const style2 = getComputedStyle(root);
      const color2 = (k) => style2.getPropertyValue("--" + k).trim();
      const x = (i2) => pad + i2 * (width - 2 * pad) / Math.max(1, moves.length);
      const y = (i2) => height * graphY(scores2[i2].cp);
      const marker = (i2) => color2(grades2[i2]?.label || "muted");
      const stroke = (x1, y1, x2, y2, c, w) => {
        ctx2.beginPath();
        ctx2.moveTo(x1, y1);
        ctx2.lineTo(x2, y2);
        ctx2.strokeStyle = c;
        ctx2.lineWidth = w;
        ctx2.stroke();
      };
      const dot = (i2, r, c) => {
        ctx2.beginPath();
        ctx2.arc(x(i2), y(i2), r, 0, 2 * Math.PI);
        ctx2.fillStyle = c;
        ctx2.fill();
      };
      ctx2.strokeStyle = color2("line");
      ctx2.setLineDash([3, 3]);
      stroke(0, height / 2, width, height / 2, color2("muted"), 0.8);
      ctx2.setLineDash([]);
      ctx2.lineJoin = ctx2.lineCap = "round";
      if (scores2.length) {
        ctx2.beginPath();
        ctx2.moveTo(pad, height / 2);
        scores2.forEach((_, i2) => ctx2.lineTo(x(i2), y(i2)));
        ctx2.lineTo(x(scores2.length - 1), height / 2);
        ctx2.closePath();
        ctx2.fillStyle = color2("Good");
        ctx2.globalAlpha = 0.13;
        ctx2.fill();
        ctx2.globalAlpha = 1;
      }
      for (let i2 = 1; i2 < scores2.length; i2++)
        stroke(x(i2 - 1), y(i2 - 1), x(i2), y(i2), marker(i2), 2.4);
      grades2.forEach((g, i2) => {
        if (g.loss >= 5 || moves.length <= 40)
          dot(i2, g.loss >= 10 ? 3 : 2, marker(i2));
      });
      const i = hover ?? cursor2;
      stroke(x(i), 0, x(i), height, color2("ink"), 1);
      tip2.hidden = hover === null || !scores2[i];
      if (scores2[i]) {
        dot(i, 4.5, color2("panel"));
        dot(i, 3.1, marker(i));
        if (!tip2.hidden) {
          tip2.textContent = description(i);
          tip2.style.left = Math.max(
            0,
            Math.min(width - tip2.offsetWidth, x(i) - tip2.offsetWidth / 2)
          ) + "px";
          tip2.style.top = y(i) > height / 2 ? "2px" : "auto";
          tip2.style.bottom = y(i) > height / 2 ? "auto" : "2px";
        }
      }
    }
    function description(i) {
      const { scores: scores2, grades: grades2, moves } = data;
      const san = i ? Math.ceil(i / 2) + (i % 2 ? ". " : "\u2026 ") + moves[i - 1].san : tr("Start");
      return [san, grades2[i] && tr(grades2[i].label), scoreText2(scores2[i])].filter(Boolean).join(" \xB7 ");
    }
    function position(e) {
      const fraction = (e.clientX - canvas.getBoundingClientRect().left - pad) / (canvas.clientWidth - 2 * pad);
      return Math.min(
        data.moves.length,
        Math.max(0, Math.round(fraction * data.moves.length))
      );
    }
    canvas.onpointermove = (e) => {
      hover = position(e);
      draw();
    };
    canvas.onpointerleave = () => {
      hover = null;
      draw();
    };
    canvas.onclick = (e) => {
      hover = null;
      jump(position(e));
    };
    canvas.onkeydown = (e) => {
      const moves = {
        ArrowLeft: data.cursor - 1,
        ArrowRight: data.cursor + 1,
        Home: 0,
        End: data.moves.length
      };
      if (!Object.hasOwn(moves, e.key)) return;
      e.preventDefault();
      e.stopPropagation();
      hover = null;
      jump(moves[e.key]);
    };
    new ResizeObserver(draw).observe(canvas);
    new MutationObserver(draw).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"]
    });
    return (scores2, grades2, moves, cursor2) => {
      if (scores2 !== data?.scores) hover = null;
      data = { scores: scores2, grades: grades2, moves, cursor: cursor2 };
      canvas.setAttribute("aria-valuemax", moves.length);
      canvas.setAttribute("aria-valuenow", cursor2);
      canvas.setAttribute("aria-valuetext", description(cursor2));
      draw();
    };
  }

  // src/coach.js
  var values = { p: 1, n: 3, b: 3, r: 5, q: 9 };
  var say = (key, args = {}) => tr(key).replace(/\{(\w+)\}/g, (_, k) => args[k]);
  function variation(fen, score) {
    if (!score.best) return [];
    const game2 = new Chess(fen), line2 = [];
    const pv = score.pv?.[0] === score.best ? score.pv : [score.best];
    for (const uci2 of pv.slice(0, 5)) {
      if (!/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci2)) break;
      try {
        line2.push(
          game2.move({
            from: uci2.slice(0, 2),
            to: uci2.slice(2, 4),
            promotion: uci2[4]
          })
        );
      } catch {
        break;
      }
    }
    return line2;
  }
  function balance(line2, side2) {
    return line2.reduce(
      (sum, m) => sum + (m.color === side2 ? 1 : -1) * ((values[m.captured] || 0) + (m.promotion ? values[m.promotion] - 1 : 0)),
      0
    );
  }
  function feature(m) {
    if (m.san.endsWith("#")) return say("{move} is checkmate.", { move: m.san });
    if (m.promotion) return say("{move} promotes the pawn.", { move: m.san });
    if (m.isQueensideCastle() || m.isKingsideCastle())
      return tr(
        "Castling moves the king off the center files and brings the rook into play."
      );
    if (m.captured)
      return say("{move} takes the piece on {square}.", {
        move: m.san,
        square: m.isEnPassant() ? m.to[0] + m.from[1] : m.to
      });
    if (m.san.endsWith("+"))
      return say("{move} forces a response to check.", { move: m.san });
    const game2 = new Chess(m.after);
    const targets = game2.board().flat().filter(
      (p) => p && p.color !== m.color && values[p.type] > values[m.piece] && game2.attackers(p.square, m.color).includes(m.to)
    );
    if (targets.length >= 2)
      return say("{move} attacks both {a} and {b}.", {
        move: m.san,
        a: targets[0].square,
        b: targets[1].square
      });
    if (targets.length)
      return say("{move} attacks the piece on {square}.", {
        move: m.san,
        square: targets[0].square
      });
    if (["n", "b"].includes(m.piece) && m.from[1] === (m.color === "w" ? "1" : "8") && m.to[1] !== m.from[1])
      return say("{move} develops a piece off the back rank.", { move: m.san });
    if (["d4", "e4", "d5", "e5"].includes(m.to))
      return say("{move} occupies the center.", { move: m.san });
    const pressure = ["e4", "d4", "e5", "d5"].filter(
      (sq) => game2.attackers(sq, m.color).includes(m.to)
    );
    if (pressure.length)
      return say("{move} controls {square} in the center.", {
        move: m.san,
        square: pressure.join(", ")
      });
    const old = new Chess(m.before);
    if (m.piece !== "k" && old.isAttacked(m.from, game2.turn()) && !game2.isAttacked(m.to, game2.turn()))
      return say("{move} moves an attacked piece out of danger.", {
        move: m.san
      });
    return "";
  }
  function explain(move3, before, after, grade2, prior) {
    const side2 = move3.color === "w" ? 1 : -1;
    const best = variation(move3.before, before);
    const reply = variation(move3.after, after);
    const accurate = grade2.label === "Best" || grade2.label === "Good";
    const played = [move3, ...reply].slice(0, 5);
    let reason;
    if (after.mated || move3.san.endsWith("#")) reason = feature(move3);
    else if (after.draw) reason = tr("This move ends the game in a draw.");
    else if (after.mate * side2 < 0 && !(before.mate * side2 < 0))
      reason = say("{move} allows forced mate. It starts with {reply}.", {
        move: move3.san,
        reply: after.san
      });
    else if (after.mate * side2 > 0)
      reason = tr("Stockfish finds a forced mate even against the best defense.");
    else if (before.mate * side2 > 0 && !after.mate && grade2.label !== "Best")
      reason = say(
        "Stockfish saw a forced mate with {best}. It no longer sees one after {move}.",
        { best: before.san, move: move3.san }
      );
    else if (!accurate) {
      const loss = say(
        "Estimated winning chances fell by {loss} percentage points.",
        { loss: Math.round(grade2.loss) }
      );
      const delta = balance(best, move3.color) - balance(played, move3.color);
      if (before.mate * side2 < 0)
        reason = tr("The opponent already had a forced mate.");
      else if (reply[0]?.captured && delta > 0) {
        const r = reply[0];
        const piece = tr(
          { p: "Pawn", n: "Knight", b: "Bishop", r: "Rook", q: "Queen" }[r.captured]
        );
        reason = say("{piece} on {square} can be taken with {reply}.", {
          piece,
          square: r.isEnPassant() ? r.to[0] + r.from[1] : r.to,
          reply: r.san
        }) + " " + loss;
      } else if (reply[0]?.san.endsWith("+"))
        reason = feature(reply[0]) + " " + loss;
      else if (best[0] && feature(best[0]))
        reason = feature(best[0]) + " " + loss;
      else if (after.best)
        reason = say("Stockfish preferred {best}. The move played allows {reply}.", {
          best: before.san,
          reply: after.san
        }) + " " + loss;
      else reason = loss;
    } else {
      const gain = balance(played, move3.color);
      const effect = move3.captured && prior?.captured && prior.to === move3.to ? say("{move} recaptures on {square} after {prior}.", {
        move: move3.san,
        square: move3.to,
        prior: prior.san
      }) : feature(move3);
      let outcome2 = grade2.label === "Best" ? tr("Stockfish ranks this move first.") : tr(
        "Estimated winning chances drop by less than five percentage points."
      );
      if (after.mate * side2 < 0)
        outcome2 = tr("The opponent already had a forced mate.");
      else if (!effect && after.best && before.cp * side2 < -100 && after.cp * side2 < -100)
        outcome2 = say(
          "{side} is still worse, but this line limits further losses.",
          { side: tr(side2 === 1 ? "White" : "Black") }
        );
      else if (after.cp * side2 >= 300)
        outcome2 = say("The position still gives {side} a clear advantage.", {
          side: tr(side2 === 1 ? "White" : "Black")
        });
      else if (Math.abs(after.cp) <= 50)
        outcome2 = tr("The position is close to equal.");
      else if (gain >= 2 && reply.length >= 2 && !played.at(-1).captured)
        outcome2 = say("The line shown gains {points} points of material.", {
          points: gain
        });
      if (!effect && reply.length && reply[0].captured && reply[1]?.captured && reply[0].to === reply[1].to)
        outcome2 = say("After {reply}, the recapture {response} is available.", {
          reply: reply[0].san,
          response: reply[1].san
        });
      reason = [effect, outcome2].filter(Boolean).join(" ");
    }
    const format = (line2) => line2.map((m) => m.san).join(" ");
    const lines = [];
    if (reply.length && !after.draw && !after.mated)
      lines.push([tr("Possible reply"), format(reply.slice(0, 4))]);
    if (best.length && grade2.label !== "Best" && !after.mated)
      lines.push([tr("Best line"), format(best.slice(0, 4))]);
    return { reason, lines };
  }

  // src/board-extras.js
  function barAllowed(enabled, mode2, result2) {
    return enabled && (mode2 !== "lan" || !!result2);
  }
  function barState(value, face2) {
    const cp = value?.cp ?? 0;
    const white = value?.mate || value?.mated ? cp > 0 ? 100 : 0 : 50 + 48 * Math.tanh(cp / 500);
    const text = !value ? "\u2026" : value.mated ? cp < 0 ? "0\u20131" : "1\u20130" : value.mate ? "M" + Math.abs(value.mate) : Math.abs(cp / 100).toFixed(1);
    return {
      white,
      flipped: face2 === "b",
      ahead: cp < 0 ? "b" : "w",
      text
    };
  }
  function boardMeter(element, engine, format) {
    let key, timeout, last, face2;
    function paint(value) {
      last = value;
      const state2 = barState(value, face2);
      element.style.setProperty("--white", state2.white + "%");
      element.classList.toggle("flipped", state2.flipped);
      element.classList.toggle("blackAhead", state2.ahead === "b");
      element.querySelector("span").textContent = state2.text;
      element.title = tr("Evaluation bar") + " \xB7 " + tr("White") + " " + format(value);
      element.setAttribute("aria-valuenow", Math.round(state2.white));
      element.setAttribute("aria-valuetext", element.title);
    }
    function stop2() {
      clearTimeout(timeout);
      engine.cancel();
      key = last = void 0;
    }
    return ({ enabled, orientation, fen, version: version2, score, liveStudy }) => {
      element.hidden = !enabled;
      document.body.classList.toggle("withMeter", enabled);
      if (!enabled) {
        if (key) stop2();
        return;
      }
      face2 = orientation;
      if (score || liveStudy) {
        if (key) stop2();
        paint(score);
        return;
      }
      const next = version2 + " " + fen;
      if (key === next) {
        paint(last);
        return;
      }
      stop2();
      key = next;
      paint();
      timeout = setTimeout(
        () => engine.run(
          [fen],
          (_, value) => {
            if (key === next) paint(value);
          },
          () => {
            if (key === next) {
              element.querySelector("span").textContent = "\u2013";
              element.title = tr("Stockfish analysis unavailable. Try again.");
              element.setAttribute("aria-valuetext", element.title);
            }
          }
        ),
        140
      );
    };
  }
  function playerBadge(players, color2) {
    const badge = document.createElement("span");
    badge.className = "profilePic " + color2;
    const name2 = players[color2];
    badge.textContent = name2.slice(0, 2).toUpperCase();
    badge.setAttribute("aria-hidden", "true");
    if (players[color2 + "Image"]) {
      const image = document.createElement("img");
      image.alt = "";
      image.onerror = () => image.remove();
      image.src = players[color2 + "Image"];
      badge.append(image);
    }
    return badge;
  }
  function nameplate(root, players, color2) {
    root.hidden = !players;
    if (!players) {
      root.replaceChildren();
      return;
    }
    const name2 = document.createElement("strong"), side2 = document.createElement("span"), site = document.createElement("small");
    name2.textContent = name2.title = players[color2];
    side2.textContent = tr(color2 === "white" ? "White" : "Black");
    site.textContent = players.site;
    root.replaceChildren(playerBadge(players, color2), name2, side2, site);
  }
  async function fetchPortraits(players, row, request, ready3) {
    const site = players.site === "Lichess" ? "lichess" : "chess";
    for (const color2 of ["white", "black"]) {
      const flair = row[color2 + "Flair"];
      if (site === "lichess" && !flair) continue;
      try {
        const blob = await request({ site, username: players[color2], flair });
        if (!blob?.size) continue;
        const image = await createImageBitmap(blob);
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 64;
        const size = Math.min(image.width, image.height);
        canvas.getContext("2d").drawImage(
          image,
          (image.width - size) / 2,
          (image.height - size) / 2,
          size,
          size,
          0,
          0,
          64,
          64
        );
        image.close();
        const data = canvas.toDataURL("image/webp", 0.78);
        if (data.length <= 8192 && data.startsWith("data:image/webp;base64,"))
          ready3(color2, data);
      } catch {
      }
    }
  }

  // src/sound.js
  var ctx;
  var samples = /* @__PURE__ */ new Map();
  function unlock() {
    if (!window.AudioContext) return;
    ctx ??= new AudioContext();
    if (ctx.state === "suspended") ctx.resume().catch(() => {
    });
  }
  for (const event of ["pointerdown", "keydown"])
    document.addEventListener(event, unlock, { capture: true });
  var channels = {
    Move: "Move",
    Capture: "Capture",
    Check: "Check",
    Checkmate: "Game end",
    LowTime: "Low time",
    Confirmation: "Start",
    Tick: "Clock"
  };
  function playSound(prefs2, id) {
    if (!prefs2.sound) return;
    const level = prefs2.volume * (prefs2.mix[id] ?? 100) / 1e4;
    if (!level) return;
    if (prefs2.pack === "Original" && id !== "Tick") {
      const a = samples.get(id) || new Audio("sounds/" + id + ".ogg");
      samples.set(id, a);
      a.volume = level;
      a.currentTime = 0;
      a.play().catch(() => {
      });
      return;
    }
    if (!ctx || ctx.state !== "running") return;
    const tick = id === "Tick", soft = prefs2.pack === "Felt";
    const base = {
      Move: 710,
      Capture: 430,
      Check: 1030,
      Checkmate: 380,
      LowTime: 1520,
      Confirmation: 850,
      Tick: 2200
    }[id] * (soft ? 0.68 : 1);
    const hits = {
      Capture: [0, 0.075],
      Check: [0, 0.105],
      Checkmate: [0, 0.115, 0.25],
      LowTime: [0, 0.14]
    }[id] || [0];
    hits.forEach((delay, index) => {
      const f = base * (index ? 0.84 : 1) * (1 + Math.random() * 0.045), rate = ctx.sampleRate;
      const buf = ctx.createBuffer(
        1,
        Math.floor(rate * (tick ? 0.035 : 0.18)),
        rate
      );
      const out = buf.getChannelData(0);
      for (let i = 0; i < out.length; i++) {
        const t = i / rate, phase = t * f * Math.PI * 2;
        const strike = (Math.random() - 0.5) * Math.exp(-t * 570);
        const ring = (Math.sin(phase) + 0.46 * Math.sin(phase * 1.813) + 0.24 * Math.sin(phase * 3.17)) * Math.exp(-t * (tick ? 240 : soft ? 94 : 57));
        out[i] = level * (tick ? 0.13 : soft ? 0.23 : 0.36) * (strike + ring);
      }
      const s = ctx.createBufferSource();
      s.buffer = buf;
      s.connect(ctx.destination);
      s.start(ctx.currentTime + delay);
    });
  }

  // src/display-prefs.js
  var DEFAULT_DISPLAY = Object.freeze({ mode: "light", scale: 100, animation: 190, highlight: "#f8c542", arrow: "#714613" });
  var plain = (x) => x !== null && typeof x === "object" && !Array.isArray(x) && (Object.getPrototypeOf(x) === Object.prototype || Object.getPrototypeOf(x) === null);
  var color = (x) => typeof x === "string" && /^#[0-9a-f]{6}$/i.test(x);
  function sanitizeDisplay(x) {
    const out = { ...DEFAULT_DISPLAY };
    if (!plain(x)) return out;
    if (["light", "dark", "auto"].includes(x.mode)) out.mode = x.mode;
    if (Number.isInteger(x.scale) && x.scale >= 80 && x.scale <= 130) out.scale = x.scale;
    if (Number.isInteger(x.animation) && x.animation >= 0 && x.animation <= 600) out.animation = x.animation;
    if (color(x.highlight)) out.highlight = x.highlight.toLowerCase();
    if (color(x.arrow)) out.arrow = x.arrow.toLowerCase();
    return out;
  }

  // src/storage.js
  function validTime(pace2) {
    if (pace2 === "0") return true;
    if (typeof pace2 !== "string" || !/^([1-9]\d{0,2})\+(0|[1-9]\d{0,2})$/.test(pace2))
      return false;
    const [base, add] = pace2.split("+").map(Number);
    return base <= 180 && add <= 120;
  }
  var themes = /* @__PURE__ */ new Set([
    "Walnut",
    "Cherry",
    "Teak",
    "Carrara",
    "Onyx",
    "Maple",
    "Rosewood",
    "Olive",
    "Ebony",
    "Midnight",
    "Forest",
    "Glacier",
    "Lilac"
  ]);
  var booleanPreferences = [
    "evalBar",
    "premove",
    "tick",
    "warning",
    "arrow",
    "grain",
    "sound",
    "coords",
    "dots",
    "rotate"
  ];
  var clockValue = (value) => Number.isFinite(value) && value >= 0 && value <= 24 * 60 * 60 * 1e3;
  var object = (value) => value !== null && typeof value === "object" && !Array.isArray(value) && (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
  var lanResults = /* @__PURE__ */ new Set([
    "White wins \xB7 Checkmate",
    "Black wins \xB7 Checkmate",
    "White wins \xB7 Resignation",
    "Black wins \xB7 Resignation",
    "Draw \xB7 ThreefoldRepetition",
    "Draw \xB7 FivefoldRepetition",
    "Draw \xB7 FiftyMoveRule",
    "Draw \xB7 SeventyFiveMoveRule",
    "Draw \xB7 Agreement",
    "White wins \xB7 Time expired",
    "Black wins \xB7 Time expired",
    "Draw \xB7 Time expired against a lone king",
    "Draw \xB7 Stalemate",
    "Draw \xB7 Insufficient material"
  ]);
  function sanitizePreferences(value, defaults2) {
    const prefs2 = { ...defaults2 };
    if (!object(value)) return prefs2;
    if (versions.includes(value.engine)) prefs2.engine = value.engine;
    if (locales.includes(value.locale)) prefs2.locale = value.locale;
    for (const key of booleanPreferences)
      if (typeof value[key] === "boolean") prefs2[key] = value[key];
    if (Number.isInteger(value.level) && value.level >= 1 && value.level <= 10)
      prefs2.level = value.level;
    if (Number.isInteger(value.volume) && value.volume >= 0 && value.volume <= 100)
      prefs2.volume = value.volume;
    if (Number.isInteger(value.design) && value.design >= 0 && value.design <= 2)
      prefs2.design = value.design;
    if (themes.has(value.theme)) prefs2.theme = value.theme;
    if (["Wood", "Original", "Felt"].includes(value.pack))
      prefs2.pack = value.pack;
    if (object(value.mix)) {
      prefs2.mix = { ...prefs2.mix };
      for (const k of [
        "Move",
        "Capture",
        "Check",
        "Checkmate",
        "LowTime",
        "Confirmation",
        "Tick"
      ])
        if (Number.isInteger(value.mix[k]) && value.mix[k] >= 0 && value.mix[k] <= 100)
          prefs2.mix[k] = value.mix[k];
    }
    if (["Carved", "Classic", "Silhouette", "Pewter"].includes(value.pieces))
      prefs2.pieces = value.pieces;
    if (prefs2.design !== 2 && prefs2.theme === "Midnight") prefs2.theme = "Walnut";
    prefs2.design = 2;
    return prefs2;
  }
  function thumbnail(value) {
    return typeof value === "string" && value.length <= 8192 && /^data:image\/webp;base64,UklGR[A-Za-z0-9+/]+={0,2}$/.test(value);
  }
  function sanitizeRecord(value) {
    if (!object(value) || !["cpu", "local", "lan", "review"].includes(value.mode) || !["w", "b"].includes(value.side) || !validTime(value.pace) || !Number.isInteger(value.level) || value.level < 1 || value.level > 10 || !Array.isArray(value.moves) || value.moves.length > 1e4 || !value.moves.every(
      (move3) => typeof move3 === "string" && /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(move3)
    ) || !Array.isArray(value.clock) || value.clock.length !== 2 || !value.clock.every(clockValue) || !Array.isArray(value.stamps) || value.stamps.length !== value.moves.length || !value.stamps.every(
      (stamp) => Array.isArray(stamp) && stamp.length === 2 && stamp.every(clockValue)
    ) || !Number.isFinite(value.date) || value.date < 0 || typeof value.id !== "string" || value.id.length < 1 || value.id.length > 64 || value.result !== void 0 && value.result !== null && (typeof value.result !== "string" || value.result.length > 120))
      return null;
    return {
      ...value.paused === true && value.mode === "cpu" ? { paused: true } : {},
      ...versions.includes(value.engine) ? { engine: value.engine } : {},
      ...value.mode === "review" && object(value.players) && ["Chess.com", "Lichess"].includes(value.players.site) && [value.players.white, value.players.black].every(
        (n) => typeof n === "string" && /^[a-z0-9_-]{1,40}$/i.test(n)
      ) ? {
        players: {
          white: value.players.white,
          black: value.players.black,
          site: value.players.site,
          ...thumbnail(value.players.whiteImage) ? { whiteImage: value.players.whiteImage } : {},
          ...thumbnail(value.players.blackImage) ? { blackImage: value.players.blackImage } : {}
        }
      } : {},
      mode: value.mode,
      side: value.side,
      pace: value.pace,
      level: value.level,
      clock: [...value.clock],
      stamps: value.stamps.map((stamp) => [...stamp]),
      moves: [...value.moves],
      result: value.result || "",
      date: value.date,
      id: value.id
    };
  }
  function sanitizeLibrary(value) {
    if (!Array.isArray(value)) return [];
    return value.map(sanitizeRecord).filter(Boolean).slice(0, 50);
  }
  function safeLANResult(value) {
    return lanResults.has(value) ? value : "Game ended \xB7 Result unavailable";
  }

  // node_modules/@lichess-org/chessground/dist/types.js
  var colors = ["white", "black"];
  var files = ["a", "b", "c", "d", "e", "f", "g", "h"];
  var ranks = ["1", "2", "3", "4", "5", "6", "7", "8"];

  // node_modules/@lichess-org/chessground/dist/util.js
  var invRanks = [...ranks].reverse();
  var allKeys = files.flatMap((f) => ranks.map((r) => f + r));
  var pos2key = (pos) => pos.every((x) => x >= 0 && x <= 7) ? allKeys[8 * pos[0] + pos[1]] : void 0;
  var pos2keyUnsafe = (pos) => pos2key(pos);
  var key2pos = (k) => [k.charCodeAt(0) - 97, k.charCodeAt(1) - 49];
  var allPos = allKeys.map(key2pos);
  var allPosAndKey = allKeys.map((key, i) => ({ key, pos: allPos[i] }));
  function memo(f) {
    let v;
    const ret = () => {
      if (v === void 0)
        v = f();
      return v;
    };
    ret.clear = () => {
      v = void 0;
    };
    return ret;
  }
  var timer = () => {
    let startAt;
    return {
      start() {
        startAt = performance.now();
      },
      cancel() {
        startAt = void 0;
      },
      stop() {
        if (!startAt)
          return 0;
        const time = performance.now() - startAt;
        startAt = void 0;
        return time;
      }
    };
  };
  var opposite = (c) => c === "white" ? "black" : "white";
  var distanceSq = (pos1, pos2) => (pos1[0] - pos2[0]) ** 2 + (pos1[1] - pos2[1]) ** 2;
  var samePiece = (p1, p2) => p1.role === p2.role && p1.color === p2.color;
  var samePos = (p1, p2) => p1[0] === p2[0] && p1[1] === p2[1];
  var posToTranslate = (bounds) => (pos, asWhite) => [
    (asWhite ? pos[0] : 7 - pos[0]) * bounds.width / 8,
    (asWhite ? 7 - pos[1] : pos[1]) * bounds.height / 8
  ];
  var translate = (el, pos) => {
    el.style.transform = `translate(${pos[0]}px,${pos[1]}px)`;
  };
  var translateAndScale = (el, pos, scale = 1) => {
    el.style.transform = `translate(${pos[0]}px,${pos[1]}px) scale(${scale})`;
  };
  var setVisible = (el, v) => {
    el.style.display = v ? "" : "none";
  };
  var eventPosition = (e) => {
    if (e.clientX || e.clientX === 0)
      return [e.clientX, e.clientY];
    if (e.targetTouches?.[0])
      return [e.targetTouches[0].clientX, e.targetTouches[0].clientY];
    return void 0;
  };
  var isFireMac = memo(() => !("ontouchstart" in window) && ["macintosh", "firefox"].every((x) => navigator.userAgent.toLowerCase().includes(x)));
  var isRightButton = (e) => e.button === 2 && !(e.ctrlKey && isFireMac());
  var createEl = (tagName, className) => {
    const el = document.createElement(tagName);
    if (className)
      el.className = className;
    return el;
  };
  function computeSquareCenter(key, asWhite, bounds) {
    const pos = key2pos(key);
    if (!asWhite) {
      pos[0] = 7 - pos[0];
      pos[1] = 7 - pos[1];
    }
    return [
      bounds.left + bounds.width * pos[0] / 8 + bounds.width / 16,
      bounds.top + bounds.height * (7 - pos[1]) / 8 + bounds.height / 16
    ];
  }
  var diff = (a, b) => Math.abs(a - b);
  var knightDir = (x1, y1, x2, y2) => diff(x1, x2) * diff(y1, y2) === 2;
  var rookDir = (x1, y1, x2, y2) => x1 === x2 !== (y1 === y2);
  var bishopDir = (x1, y1, x2, y2) => diff(x1, x2) === diff(y1, y2) && x1 !== x2;
  var queenDir = (x1, y1, x2, y2) => rookDir(x1, y1, x2, y2) || bishopDir(x1, y1, x2, y2);
  var kingDirNonCastling = (x1, y1, x2, y2) => Math.max(diff(x1, x2), diff(y1, y2)) === 1;
  var pawnDirAdvance = (x1, y1, x2, y2, isDirectionUp) => {
    const step2 = isDirectionUp ? 1 : -1;
    return x1 === x2 && (y2 === y1 + step2 || // allow 2 squares from first two ranks, for horde
    y2 === y1 + 2 * step2 && (isDirectionUp ? y1 <= 1 : y1 >= 6));
  };
  var squaresBetween = (x1, y1, x2, y2) => {
    const dx = x2 - x1;
    const dy = y2 - y1;
    if (dx && dy && Math.abs(dx) !== Math.abs(dy))
      return [];
    const stepX = Math.sign(dx), stepY = Math.sign(dy);
    const squares = [];
    let x = x1 + stepX, y = y1 + stepY;
    while (x !== x2 || y !== y2) {
      squares.push([x, y]);
      x += stepX;
      y += stepY;
    }
    return squares.map(pos2key).filter((k) => k !== void 0);
  };

  // node_modules/@lichess-org/chessground/dist/anim.js
  var anim = (mutation, state2) => state2.animation.enabled ? animate(mutation, state2) : render(mutation, state2);
  function render(mutation, state2) {
    const result2 = mutation(state2);
    state2.dom.redraw();
    return result2;
  }
  var makePiece = (key, piece) => ({
    key,
    pos: key2pos(key),
    piece
  });
  var closer = (piece, pieces) => pieces.sort((p1, p2) => distanceSq(piece.pos, p1.pos) - distanceSq(piece.pos, p2.pos))[0];
  function computePlan(prevPieces, current2) {
    const anims = /* @__PURE__ */ new Map(), animedOrigs = [], fadings = /* @__PURE__ */ new Map(), missings = [], news = [], prePieces = /* @__PURE__ */ new Map();
    let curP, preP, vector;
    for (const [k, p] of prevPieces) {
      prePieces.set(k, makePiece(k, p));
    }
    for (const key of allKeys) {
      curP = current2.pieces.get(key);
      preP = prePieces.get(key);
      if (curP) {
        if (preP) {
          if (!samePiece(curP, preP.piece)) {
            missings.push(preP);
            news.push(makePiece(key, curP));
          }
        } else
          news.push(makePiece(key, curP));
      } else if (preP)
        missings.push(preP);
    }
    for (const newP of news) {
      preP = closer(newP, missings.filter((p) => samePiece(newP.piece, p.piece)));
      if (preP) {
        vector = [preP.pos[0] - newP.pos[0], preP.pos[1] - newP.pos[1]];
        anims.set(newP.key, vector.concat(vector));
        animedOrigs.push(preP.key);
      }
    }
    for (const p of missings) {
      if (!animedOrigs.includes(p.key))
        fadings.set(p.key, p.piece);
    }
    return {
      anims,
      fadings
    };
  }
  function step(state2, now) {
    const cur = state2.animation.current;
    if (cur === void 0) {
      if (!state2.dom.destroyed)
        state2.dom.redrawNow();
      return;
    }
    const rest = 1 - (now - cur.start) * cur.frequency;
    if (rest <= 0) {
      state2.animation.current = void 0;
      state2.dom.redrawNow();
    } else {
      const ease = easing(rest);
      for (const cfg of cur.plan.anims.values()) {
        cfg[2] = cfg[0] * ease;
        cfg[3] = cfg[1] * ease;
      }
      state2.dom.redrawNow(true);
      requestAnimationFrame((now2 = performance.now()) => step(state2, now2));
    }
  }
  function animate(mutation, state2) {
    const prevPieces = new Map(state2.pieces);
    const result2 = mutation(state2);
    const plan = computePlan(prevPieces, state2);
    if (plan.anims.size || plan.fadings.size) {
      const alreadyRunning = state2.animation.current && state2.animation.current.start;
      state2.animation.current = {
        start: performance.now(),
        frequency: 1 / state2.animation.duration,
        plan
      };
      if (!alreadyRunning)
        step(state2, performance.now());
    } else {
      state2.dom.redraw();
    }
    return result2;
  }
  var easing = (t) => t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1;

  // node_modules/@lichess-org/chessground/dist/premove.js
  var pawn = (ctx2) => diff(ctx2.orig.pos[0], ctx2.dest.pos[0]) <= 1 && (diff(ctx2.orig.pos[0], ctx2.dest.pos[0]) === 1 ? ctx2.dest.pos[1] === ctx2.orig.pos[1] + (ctx2.color === "white" ? 1 : -1) : pawnDirAdvance(...ctx2.orig.pos, ...ctx2.dest.pos, ctx2.color === "white"));
  var knight = (ctx2) => knightDir(...ctx2.orig.pos, ...ctx2.dest.pos);
  var bishop = (ctx2) => bishopDir(...ctx2.orig.pos, ...ctx2.dest.pos);
  var rook = (ctx2) => rookDir(...ctx2.orig.pos, ...ctx2.dest.pos);
  var queen = (ctx2) => bishop(ctx2) || rook(ctx2);
  var king = (ctx2) => kingDirNonCastling(...ctx2.orig.pos, ...ctx2.dest.pos) || ctx2.orig.pos[1] === ctx2.dest.pos[1] && ctx2.orig.pos[1] === (ctx2.color === "white" ? 0 : 7) && (ctx2.orig.pos[0] === 4 && (ctx2.dest.pos[0] === 2 && ctx2.rookFilesFriendlies.includes(0) || ctx2.dest.pos[0] === 6 && ctx2.rookFilesFriendlies.includes(7)) || ctx2.rookFilesFriendlies.includes(ctx2.dest.pos[0]));
  var mobilityByRole = { pawn, knight, bishop, rook, queen, king };
  function premove(state2, key) {
    const pieces = state2.pieces;
    const piece = pieces.get(key);
    if (!piece || piece.color === state2.turnColor)
      return [];
    const color2 = piece.color, friendlies = new Map([...pieces].filter(([_, p]) => p.color === color2)), enemies = new Map([...pieces].filter(([_, p]) => p.color === opposite(color2))), orig = { key, pos: key2pos(key) }, mobility = (ctx2) => mobilityByRole[piece.role](ctx2) && state2.premovable.additionalPremoveRequirements(ctx2), partialCtx = {
      orig,
      role: piece.role,
      allPieces: pieces,
      friendlies,
      enemies,
      color: color2,
      rookFilesFriendlies: Array.from(pieces).filter(([k, p]) => k[1] === (color2 === "white" ? "1" : "8") && p.color === color2 && p.role === "rook").map(([k]) => key2pos(k)[0]),
      lastMove: state2.lastMove
    };
    return allPosAndKey.filter((dest) => mobility({ ...partialCtx, dest })).map((pk) => pk.key);
  }

  // node_modules/@lichess-org/chessground/dist/board.js
  function callUserFunction(f, ...args) {
    if (f)
      setTimeout(() => f(...args), 1);
  }
  function toggleOrientation(state2) {
    state2.orientation = opposite(state2.orientation);
    state2.animation.current = state2.draggable.current = state2.selected = void 0;
  }
  function setPieces(state2, pieces) {
    for (const [key, piece] of pieces) {
      if (piece)
        state2.pieces.set(key, piece);
      else
        state2.pieces.delete(key);
    }
  }
  function setCheck(state2, color2) {
    state2.check = void 0;
    if (color2 === true)
      color2 = state2.turnColor;
    if (color2)
      for (const [k, p] of state2.pieces) {
        if (p.role === "king" && p.color === color2) {
          state2.check = k;
        }
      }
  }
  function setPremove(state2, orig, dest, meta) {
    unsetPredrop(state2);
    state2.premovable.current = [orig, dest];
    callUserFunction(state2.premovable.events.set, orig, dest, meta);
  }
  function unsetPremove(state2) {
    if (state2.premovable.current) {
      state2.premovable.current = void 0;
      callUserFunction(state2.premovable.events.unset);
    }
  }
  function setPredrop(state2, role, key) {
    unsetPremove(state2);
    state2.predroppable.current = { role, key };
    callUserFunction(state2.predroppable.events.set, role, key);
  }
  function unsetPredrop(state2) {
    const pd = state2.predroppable;
    if (pd.current) {
      pd.current = void 0;
      callUserFunction(pd.events.unset);
    }
  }
  function tryAutoCastle(state2, orig, dest) {
    if (!state2.autoCastle)
      return false;
    const king2 = state2.pieces.get(orig);
    if (!king2 || king2.role !== "king")
      return false;
    const origPos = key2pos(orig);
    const destPos = key2pos(dest);
    if (origPos[1] !== 0 && origPos[1] !== 7 || origPos[1] !== destPos[1])
      return false;
    if (origPos[0] === 4 && !state2.pieces.has(dest)) {
      if (destPos[0] === 6)
        dest = pos2keyUnsafe([7, destPos[1]]);
      else if (destPos[0] === 2)
        dest = pos2keyUnsafe([0, destPos[1]]);
    }
    const rook2 = state2.pieces.get(dest);
    if (!rook2 || rook2.color !== king2.color || rook2.role !== "rook")
      return false;
    state2.pieces.delete(orig);
    state2.pieces.delete(dest);
    if (origPos[0] < destPos[0]) {
      state2.pieces.set(pos2keyUnsafe([6, destPos[1]]), king2);
      state2.pieces.set(pos2keyUnsafe([5, destPos[1]]), rook2);
    } else {
      state2.pieces.set(pos2keyUnsafe([2, destPos[1]]), king2);
      state2.pieces.set(pos2keyUnsafe([3, destPos[1]]), rook2);
    }
    return true;
  }
  function tryEnPassant(state2, orig, dest) {
    const origPiece = state2.pieces.get(orig);
    if (!origPiece || origPiece.role !== "pawn")
      return void 0;
    const origPos = key2pos(orig);
    const destPos = key2pos(dest);
    if (origPos[0] === destPos[0])
      return void 0;
    if (state2.pieces.has(dest))
      return void 0;
    const captureKey = pos2key([destPos[0], origPos[1]]);
    if (!captureKey)
      return void 0;
    const captured = state2.pieces.get(captureKey);
    if (!captured || captured.color === origPiece.color || captured.role !== "pawn")
      return void 0;
    state2.pieces.delete(captureKey);
    return captured;
  }
  function baseMove(state2, orig, dest) {
    const origPiece = state2.pieces.get(orig), destPiece = state2.pieces.get(dest);
    if (orig === dest || !origPiece)
      return false;
    const captured = destPiece && destPiece.color !== origPiece.color ? destPiece : tryEnPassant(state2, orig, dest);
    if (dest === state2.selected)
      unselect(state2);
    callUserFunction(state2.events.move, orig, dest, captured);
    if (!tryAutoCastle(state2, orig, dest)) {
      state2.pieces.set(dest, origPiece);
      state2.pieces.delete(orig);
    }
    state2.lastMove = [orig, dest];
    state2.check = void 0;
    callUserFunction(state2.events.change);
    return captured || true;
  }
  function baseNewPiece(state2, piece, key, force) {
    if (state2.pieces.has(key)) {
      if (force)
        state2.pieces.delete(key);
      else
        return false;
    }
    callUserFunction(state2.events.dropNewPiece, piece, key);
    state2.pieces.set(key, piece);
    state2.lastMove = [key];
    state2.check = void 0;
    callUserFunction(state2.events.change);
    state2.movable.dests = void 0;
    state2.turnColor = opposite(state2.turnColor);
    return true;
  }
  function baseUserMove(state2, orig, dest) {
    const result2 = baseMove(state2, orig, dest);
    if (result2) {
      state2.movable.dests = void 0;
      state2.turnColor = opposite(state2.turnColor);
      state2.animation.current = void 0;
    }
    return result2;
  }
  function userMove(state2, orig, dest) {
    if (canMove(state2, orig, dest)) {
      const result2 = baseUserMove(state2, orig, dest);
      if (result2) {
        const holdTime = state2.hold.stop();
        unselect(state2);
        const metadata = {
          premove: false,
          ctrlKey: state2.stats.ctrlKey,
          holdTime
        };
        if (result2 !== true)
          metadata.captured = result2;
        callUserFunction(state2.movable.events.after, orig, dest, metadata);
        return true;
      }
    } else if (canPremove(state2, orig, dest)) {
      setPremove(state2, orig, dest, {
        ctrlKey: state2.stats.ctrlKey
      });
      unselect(state2);
      return true;
    }
    unselect(state2);
    return false;
  }
  function dropNewPiece(state2, orig, dest, force) {
    const piece = state2.pieces.get(orig);
    if (piece && (canDrop(state2, orig, dest) || force)) {
      state2.pieces.delete(orig);
      baseNewPiece(state2, piece, dest, force);
      callUserFunction(state2.movable.events.afterNewPiece, piece.role, dest, {
        premove: false,
        predrop: false
      });
    } else if (piece && canPredrop(state2, orig, dest)) {
      setPredrop(state2, piece.role, dest);
    } else {
      unsetPremove(state2);
      unsetPredrop(state2);
    }
    state2.pieces.delete(orig);
    unselect(state2);
  }
  function selectSquare(state2, key, force) {
    callUserFunction(state2.events.select, key);
    if (state2.selected) {
      if (state2.selected === key && !state2.draggable.enabled) {
        unselect(state2);
        state2.hold.cancel();
        return;
      } else if ((state2.selectable.enabled || force) && state2.selected !== key) {
        if (userMove(state2, state2.selected, key)) {
          state2.stats.dragged = false;
          return;
        }
      }
    }
    if ((state2.selectable.enabled || state2.draggable.enabled) && (isMovable(state2, key) || isPremovable(state2, key))) {
      setSelected(state2, key);
      state2.hold.start();
    }
  }
  function setSelected(state2, key) {
    state2.selected = key;
    if (!isPremovable(state2, key))
      state2.premovable.dests = void 0;
    else if (!state2.premovable.customDests)
      state2.premovable.dests = premove(state2, key);
  }
  function unselect(state2) {
    state2.selected = void 0;
    state2.premovable.dests = void 0;
    state2.hold.cancel();
  }
  function isMovable(state2, orig) {
    const piece = state2.pieces.get(orig);
    return !!piece && (state2.movable.color === "both" || state2.movable.color === piece.color && state2.turnColor === piece.color);
  }
  var canMove = (state2, orig, dest) => orig !== dest && isMovable(state2, orig) && (state2.movable.free || !!state2.movable.dests?.get(orig)?.includes(dest));
  function canDrop(state2, orig, dest) {
    const piece = state2.pieces.get(orig);
    return !!piece && (orig === dest || !state2.pieces.has(dest)) && (state2.movable.color === "both" || state2.movable.color === piece.color && state2.turnColor === piece.color);
  }
  function isPremovable(state2, orig) {
    const piece = state2.pieces.get(orig);
    return !!piece && state2.premovable.enabled && state2.movable.color === piece.color && state2.turnColor !== piece.color;
  }
  var canPremove = (state2, orig, dest) => orig !== dest && isPremovable(state2, orig) && (state2.premovable.customDests?.get(orig) ?? premove(state2, orig)).includes(dest);
  function canPredrop(state2, orig, dest) {
    const piece = state2.pieces.get(orig);
    const destPiece = state2.pieces.get(dest);
    return !!piece && (!destPiece || destPiece.color !== state2.movable.color) && state2.predroppable.enabled && (piece.role !== "pawn" || dest[1] !== "1" && dest[1] !== "8") && state2.movable.color === piece.color && state2.turnColor !== piece.color;
  }
  function isDraggable(state2, orig) {
    const piece = state2.pieces.get(orig);
    return !!piece && state2.draggable.enabled && (state2.movable.color === "both" || state2.movable.color === piece.color && (state2.turnColor === piece.color || state2.premovable.enabled));
  }
  function playPremove(state2) {
    const move3 = state2.premovable.current;
    if (!move3)
      return false;
    const orig = move3[0], dest = move3[1];
    let success = false;
    if (canMove(state2, orig, dest)) {
      const result2 = baseUserMove(state2, orig, dest);
      if (result2) {
        const metadata = { premove: true };
        if (result2 !== true)
          metadata.captured = result2;
        callUserFunction(state2.movable.events.after, orig, dest, metadata);
        success = true;
      }
    }
    unsetPremove(state2);
    return success;
  }
  function playPredrop(state2, validate) {
    const drop2 = state2.predroppable.current;
    let success = false;
    if (!drop2)
      return false;
    if (validate(drop2)) {
      const piece = {
        role: drop2.role,
        color: state2.movable.color
      };
      if (baseNewPiece(state2, piece, drop2.key)) {
        callUserFunction(state2.movable.events.afterNewPiece, drop2.role, drop2.key, {
          premove: false,
          predrop: true
        });
        success = true;
      }
    }
    unsetPredrop(state2);
    return success;
  }
  function cancelMove(state2) {
    unsetPremove(state2);
    unsetPredrop(state2);
    unselect(state2);
  }
  function stop(state2) {
    state2.movable.color = state2.movable.dests = state2.animation.current = void 0;
    cancelMove(state2);
  }
  function getKeyAtDomPos(pos, asWhite, bounds) {
    let file2 = Math.floor(8 * (pos[0] - bounds.left) / bounds.width);
    if (!asWhite)
      file2 = 7 - file2;
    let rank2 = 7 - Math.floor(8 * (pos[1] - bounds.top) / bounds.height);
    if (!asWhite)
      rank2 = 7 - rank2;
    return file2 >= 0 && file2 < 8 && rank2 >= 0 && rank2 < 8 ? pos2key([file2, rank2]) : void 0;
  }
  function getSnappedKeyAtDomPos(orig, pos, asWhite, bounds) {
    const origPos = key2pos(orig);
    const validSnapPos = allPos.filter((pos2) => samePos(origPos, pos2) || queenDir(origPos[0], origPos[1], pos2[0], pos2[1]) || knightDir(origPos[0], origPos[1], pos2[0], pos2[1]));
    const validSnapCenters = validSnapPos.map((pos2) => computeSquareCenter(pos2keyUnsafe(pos2), asWhite, bounds));
    const validSnapDistances = validSnapCenters.map((pos2) => distanceSq(pos, pos2));
    const [, closestSnapIndex] = validSnapDistances.reduce((a, b, index) => a[0] < b ? a : [b, index], [validSnapDistances[0], 0]);
    return pos2key(validSnapPos[closestSnapIndex]);
  }
  var whitePov = (s) => s.orientation === "white";

  // node_modules/@lichess-org/chessground/dist/fen.js
  var initial = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR";
  var roles = {
    p: "pawn",
    r: "rook",
    n: "knight",
    b: "bishop",
    q: "queen",
    k: "king"
  };
  var letters = {
    pawn: "p",
    rook: "r",
    knight: "n",
    bishop: "b",
    queen: "q",
    king: "k"
  };
  function read(fen) {
    if (fen === "start")
      fen = initial;
    const pieces = /* @__PURE__ */ new Map();
    let row = 7, col = 0;
    for (const c of fen) {
      switch (c) {
        case " ":
        case "[":
          return pieces;
        case "/":
          --row;
          if (row < 0)
            return pieces;
          col = 0;
          break;
        case "~": {
          const k = pos2key([col - 1, row]);
          const piece = k && pieces.get(k);
          if (piece)
            piece.promoted = true;
          break;
        }
        default: {
          const nb = c.charCodeAt(0);
          if (nb < 57)
            col += nb - 48;
          else {
            const role = c.toLowerCase();
            const key = pos2key([col, row]);
            if (key)
              pieces.set(key, {
                role: roles[role],
                color: c === role ? "black" : "white"
              });
            ++col;
          }
        }
      }
    }
    return pieces;
  }
  function write(pieces) {
    return invRanks.map((y) => files.map((x) => {
      const piece = pieces.get(x + y);
      if (piece) {
        let p = letters[piece.role];
        if (piece.color === "white")
          p = p.toUpperCase();
        if (piece.promoted)
          p += "~";
        return p;
      } else
        return "1";
    }).join("")).join("/").replace(/1{2,}/g, (s) => s.length.toString());
  }

  // node_modules/@lichess-org/chessground/dist/config.js
  function applyAnimation(state2, config) {
    if (config.animation) {
      deepMerge(state2.animation, config.animation);
      if ((state2.animation.duration || 0) < 70)
        state2.animation.enabled = false;
    }
  }
  function configure(state2, config) {
    if (config.movable?.dests)
      state2.movable.dests = void 0;
    if (config.drawable?.autoShapes)
      state2.drawable.autoShapes = [];
    deepMerge(state2, config);
    if (config.fen) {
      state2.pieces = read(config.fen);
      state2.drawable.shapes = config.drawable?.shapes || [];
    }
    if ("check" in config)
      setCheck(state2, config.check || false);
    if ("lastMove" in config && !config.lastMove)
      state2.lastMove = void 0;
    else if (config.lastMove)
      state2.lastMove = config.lastMove;
    if (state2.selected)
      setSelected(state2, state2.selected);
    applyAnimation(state2, config);
    if (!state2.movable.rookCastle && state2.movable.dests) {
      const rank2 = state2.movable.color === "white" ? "1" : "8", kingStartPos = "e" + rank2, dests = state2.movable.dests.get(kingStartPos), king2 = state2.pieces.get(kingStartPos);
      if (!dests || !king2 || king2.role !== "king")
        return;
      state2.movable.dests.set(kingStartPos, dests.filter((d) => !(d === "a" + rank2 && dests.includes("c" + rank2)) && !(d === "h" + rank2 && dests.includes("g" + rank2))));
    }
  }
  function deepMerge(base, extend) {
    for (const key in extend) {
      if (key === "__proto__" || key === "constructor" || !Object.prototype.hasOwnProperty.call(extend, key))
        continue;
      if (Object.prototype.hasOwnProperty.call(base, key) && isPlainObject(base[key]) && isPlainObject(extend[key]))
        deepMerge(base[key], extend[key]);
      else
        base[key] = extend[key];
    }
  }
  function isPlainObject(o) {
    if (typeof o !== "object" || o === null)
      return false;
    const proto = Object.getPrototypeOf(o);
    return proto === Object.prototype || proto === null;
  }

  // node_modules/@lichess-org/chessground/dist/draw.js
  var brushes = ["green", "red", "blue", "yellow"];
  function start(state2, e) {
    if (e.touches && e.touches.length > 1)
      return;
    e.stopPropagation();
    e.preventDefault();
    if (e.ctrlKey) {
      unselect(state2);
    } else {
      cancelMove(state2);
    }
    const pos = eventPosition(e), orig = getKeyAtDomPos(pos, whitePov(state2), state2.dom.bounds());
    if (!orig)
      return;
    state2.drawable.current = {
      orig,
      pos,
      brush: eventBrush(e),
      snapToValidMove: state2.drawable.defaultSnapToValidMove
    };
    processDraw(state2);
  }
  function processDraw(state2) {
    requestAnimationFrame(() => {
      const cur = state2.drawable.current;
      if (cur) {
        const keyAtDomPos = getKeyAtDomPos(cur.pos, whitePov(state2), state2.dom.bounds());
        if (!keyAtDomPos) {
          cur.snapToValidMove = false;
        }
        const mouseSq = cur.snapToValidMove ? getSnappedKeyAtDomPos(cur.orig, cur.pos, whitePov(state2), state2.dom.bounds()) : keyAtDomPos;
        if (mouseSq !== cur.mouseSq) {
          cur.mouseSq = mouseSq;
          cur.dest = mouseSq !== cur.orig ? mouseSq : void 0;
          state2.dom.redrawNow();
        }
        processDraw(state2);
      }
    });
  }
  function move(state2, e) {
    if (state2.drawable.current)
      state2.drawable.current.pos = eventPosition(e);
  }
  function end(state2) {
    const cur = state2.drawable.current;
    if (cur) {
      if (cur.mouseSq)
        addShape(state2.drawable, cur);
      cancel(state2);
    }
  }
  function cancel(state2) {
    if (state2.drawable.current) {
      state2.drawable.current = void 0;
      state2.dom.redraw();
    }
  }
  function clear(state2) {
    if (state2.drawable.shapes.length) {
      state2.drawable.shapes = [];
      state2.dom.redraw();
      onChange(state2.drawable);
    }
  }
  var sameEndpoints = (s1, s2) => s1.orig === s2.orig && s1.dest === s2.dest;
  var sameColor = (s1, s2) => s1.brush === s2.brush;
  function eventBrush(e) {
    const modA = (e.shiftKey || e.ctrlKey) && isRightButton(e);
    const modB = e.altKey || e.metaKey || e.getModifierState?.("AltGraph");
    return brushes[(modA ? 1 : 0) + (modB ? 2 : 0)];
  }
  function addShape(drawable, cur) {
    const similar = drawable.shapes.find((s) => sameEndpoints(s, cur));
    if (similar)
      drawable.shapes = drawable.shapes.filter((s) => !sameEndpoints(s, cur));
    if (!similar || !sameColor(similar, cur))
      drawable.shapes.push({
        orig: cur.orig,
        dest: cur.dest,
        brush: cur.brush
      });
    onChange(drawable);
  }
  function onChange(drawable) {
    if (drawable.onChange)
      drawable.onChange(drawable.shapes);
  }

  // node_modules/@lichess-org/chessground/dist/drag.js
  function start2(s, e) {
    if (!(s.trustAllEvents || e.isTrusted))
      return;
    if (e.buttons !== void 0 && e.buttons > 1)
      return;
    if (e.touches && e.touches.length > 1)
      return;
    const bounds = s.dom.bounds(), position = eventPosition(e), orig = getKeyAtDomPos(position, whitePov(s), bounds);
    if (!orig)
      return;
    const piece = s.pieces.get(orig);
    const previouslySelected = s.selected;
    if (!previouslySelected && s.drawable.enabled && (s.drawable.eraseOnMovablePieceClick || !piece || piece.color !== s.turnColor))
      clear(s);
    if (e.cancelable !== false && (!e.touches || s.blockTouchScroll || piece || previouslySelected || pieceCloseTo(s, position)))
      e.preventDefault();
    else if (e.touches)
      return;
    const hadPremove = !!s.premovable.current;
    const hadPredrop = !!s.predroppable.current;
    s.stats.ctrlKey = e.ctrlKey;
    if (s.selected && canMove(s, s.selected, orig)) {
      anim((state2) => selectSquare(state2, orig), s);
    } else {
      selectSquare(s, orig);
    }
    const stillSelected = s.selected === orig;
    const element = pieceElementByKey(s, orig);
    if (piece && element && stillSelected && isDraggable(s, orig)) {
      s.draggable.current = {
        orig,
        piece,
        origPos: position,
        pos: position,
        started: s.draggable.autoDistance && s.stats.dragged,
        element,
        previouslySelected,
        originTarget: e.target,
        keyHasChanged: false
      };
      element.cgDragging = true;
      element.classList.add("dragging");
      const ghost = s.dom.elements.ghost;
      if (ghost) {
        ghost.className = `ghost ${piece.color} ${piece.role}`;
        translate(ghost, posToTranslate(bounds)(key2pos(orig), whitePov(s)));
        setVisible(ghost, true);
      }
      processDrag(s);
    } else {
      if (hadPremove)
        unsetPremove(s);
      if (hadPredrop)
        unsetPredrop(s);
    }
    s.dom.redraw();
  }
  function pieceCloseTo(s, pos) {
    const asWhite = whitePov(s), bounds = s.dom.bounds(), radiusSq = Math.pow(s.touchIgnoreRadius * bounds.width / 16, 2) * 2;
    for (const key of s.pieces.keys()) {
      const center = computeSquareCenter(key, asWhite, bounds);
      if (distanceSq(center, pos) <= radiusSq)
        return true;
    }
    return false;
  }
  function dragNewPiece(s, piece, e, force) {
    const key = "a0";
    s.pieces.set(key, piece);
    s.dom.redraw();
    const position = eventPosition(e);
    s.draggable.current = {
      orig: key,
      piece,
      origPos: position,
      pos: position,
      started: true,
      element: () => pieceElementByKey(s, key),
      originTarget: e.target,
      newPiece: true,
      force: !!force,
      keyHasChanged: false
    };
    processDrag(s);
  }
  function processDrag(s) {
    requestAnimationFrame(() => {
      const cur = s.draggable.current;
      if (!cur)
        return;
      if (s.animation.current?.plan.anims.has(cur.orig))
        s.animation.current = void 0;
      const origPiece = s.pieces.get(cur.orig);
      if (!origPiece || !samePiece(origPiece, cur.piece))
        cancel2(s);
      else {
        if (!cur.started && distanceSq(cur.pos, cur.origPos) >= Math.pow(s.draggable.distance, 2))
          cur.started = true;
        if (cur.started) {
          if (typeof cur.element === "function") {
            const found = cur.element();
            if (!found)
              return;
            found.cgDragging = true;
            found.classList.add("dragging");
            cur.element = found;
          }
          const bounds = s.dom.bounds();
          translate(cur.element, [
            cur.pos[0] - bounds.left - bounds.width / 16,
            cur.pos[1] - bounds.top - bounds.height / 16
          ]);
          if (s.jsHover)
            handleJsHover(s, cur);
          else
            cur.keyHasChanged || (cur.keyHasChanged = cur.orig !== getKeyAtDomPos(cur.pos, whitePov(s), bounds));
        }
      }
      processDrag(s);
    });
  }
  function handleJsHover(s, cur) {
    const hoveredKey = getKeyAtDomPos(cur.pos, whitePov(s), s.dom.bounds());
    if (cur.orig !== hoveredKey) {
      cur.keyHasChanged = true;
      if (hoveredKey) {
        const isValidMove = s.movable.dests?.get(cur.orig)?.includes(hoveredKey) ?? s.premovable.dests?.includes(hoveredKey);
        if (isValidMove) {
          const hoveredValidDestSquare = s.dom.elements.board.querySelector(`.move-dest[data-key="${hoveredKey}"], .premove-dest[data-key="${hoveredKey}"]`);
          if (hoveredValidDestSquare && !hoveredValidDestSquare.classList.contains("hover")) {
            resetHoverState(s);
            hoveredValidDestSquare.classList.add("hover");
          }
        } else {
          resetHoverState(s);
        }
      }
    } else {
      resetHoverState(s);
    }
  }
  function resetHoverState(s) {
    const squares = s.dom.elements.board.querySelectorAll(`.move-dest, .premove-dest`);
    if (squares.length > 0) {
      squares.forEach((sq) => sq.classList.remove("hover"));
    }
  }
  function move2(s, e) {
    if (s.draggable.current && (!e.touches || e.touches.length < 2)) {
      s.draggable.current.pos = eventPosition(e);
    }
  }
  function end2(s, e) {
    const cur = s.draggable.current;
    if (!cur)
      return;
    if (e.type === "touchend" && e.cancelable !== false)
      e.preventDefault();
    if (e.type === "touchend" && cur.originTarget !== e.target && !cur.newPiece) {
      s.draggable.current = void 0;
      return;
    }
    unsetPremove(s);
    unsetPredrop(s);
    const eventPos = eventPosition(e) || cur.pos;
    const dest = getKeyAtDomPos(eventPos, whitePov(s), s.dom.bounds());
    if (dest && cur.started && cur.orig !== dest) {
      if (cur.newPiece)
        dropNewPiece(s, cur.orig, dest, cur.force);
      else {
        s.stats.ctrlKey = e.ctrlKey;
        if (userMove(s, cur.orig, dest))
          s.stats.dragged = true;
      }
    } else if (cur.newPiece) {
      s.pieces.delete(cur.orig);
    } else if (s.draggable.deleteOnDropOff && !dest) {
      s.pieces.delete(cur.orig);
      callUserFunction(s.events.change);
    }
    if ((cur.orig === cur.previouslySelected || cur.keyHasChanged) && (cur.orig === dest || !dest))
      unselect(s);
    else if (!s.selectable.enabled)
      unselect(s);
    removeDragElements(s);
    s.draggable.current = void 0;
    s.dom.redraw();
  }
  function cancel2(s) {
    const cur = s.draggable.current;
    if (cur) {
      if (cur.newPiece)
        s.pieces.delete(cur.orig);
      s.draggable.current = void 0;
      unselect(s);
      removeDragElements(s);
      s.dom.redraw();
    }
  }
  function removeDragElements(s) {
    const e = s.dom.elements;
    if (e.ghost)
      setVisible(e.ghost, false);
  }
  function pieceElementByKey(s, key) {
    let el = s.dom.elements.board.firstChild;
    while (el) {
      if (el.cgKey === key && el.tagName === "PIECE")
        return el;
      el = el.nextSibling;
    }
    return void 0;
  }

  // node_modules/@lichess-org/chessground/dist/explosion.js
  function explosion(state2, keys) {
    state2.exploding = { stage: 1, keys };
    state2.dom.redraw();
    setTimeout(() => {
      setStage(state2, 2);
      setTimeout(() => setStage(state2, void 0), 120);
    }, 120);
  }
  function setStage(state2, stage) {
    if (state2.exploding) {
      if (stage)
        state2.exploding.stage = stage;
      else
        state2.exploding = void 0;
      state2.dom.redraw();
    }
  }

  // node_modules/@lichess-org/chessground/dist/api.js
  function start3(state2, redrawAll) {
    function toggleOrientation2() {
      toggleOrientation(state2);
      redrawAll();
    }
    return {
      set(config) {
        if (config.orientation && config.orientation !== state2.orientation)
          toggleOrientation2();
        applyAnimation(state2, config);
        (config.fen ? anim : render)((state3) => configure(state3, config), state2);
      },
      state: state2,
      getFen: () => write(state2.pieces),
      toggleOrientation: toggleOrientation2,
      setPieces(pieces) {
        anim((state3) => setPieces(state3, pieces), state2);
      },
      selectSquare(key, force) {
        if (key)
          anim((state3) => selectSquare(state3, key, force), state2);
        else if (state2.selected) {
          unselect(state2);
          state2.dom.redraw();
        }
      },
      move(orig, dest) {
        anim((state3) => baseMove(state3, orig, dest), state2);
      },
      newPiece(piece, key) {
        anim((state3) => baseNewPiece(state3, piece, key), state2);
      },
      playPremove() {
        if (state2.premovable.current) {
          if (anim(playPremove, state2))
            return true;
          state2.dom.redraw();
        }
        return false;
      },
      playPredrop(validate) {
        if (state2.predroppable.current) {
          const result2 = playPredrop(state2, validate);
          state2.dom.redraw();
          return result2;
        }
        return false;
      },
      cancelPremove() {
        render(unsetPremove, state2);
      },
      cancelPredrop() {
        render(unsetPredrop, state2);
      },
      cancelMove() {
        render((state3) => {
          cancelMove(state3);
          cancel2(state3);
        }, state2);
      },
      stop() {
        render((state3) => {
          stop(state3);
          cancel2(state3);
        }, state2);
      },
      explode(keys) {
        explosion(state2, keys);
      },
      setAutoShapes(shapes) {
        render((state3) => state3.drawable.autoShapes = shapes, state2);
      },
      setShapes(shapes) {
        render((state3) => state3.drawable.shapes = shapes.slice(), state2);
      },
      getKeyAtDomPos(pos) {
        return getKeyAtDomPos(pos, whitePov(state2), state2.dom.bounds());
      },
      redrawAll,
      dragNewPiece(piece, event, force) {
        dragNewPiece(state2, piece, event, force);
      },
      destroy() {
        stop(state2);
        state2.dom.unbind?.();
        state2.dom.destroyed = true;
      }
    };
  }

  // node_modules/@lichess-org/chessground/dist/sync.js
  function syncShapes(shapes, root, renderShape3) {
    const hashesInDom = /* @__PURE__ */ new Map(), toRemove = [];
    for (const sc of shapes)
      hashesInDom.set(sc.hash, false);
    let el = root.firstElementChild, elHash;
    while (el) {
      elHash = el.getAttribute("cgHash");
      if (hashesInDom.has(elHash))
        hashesInDom.set(elHash, true);
      else
        toRemove.push(el);
      el = el.nextElementSibling;
    }
    for (const el2 of toRemove)
      root.removeChild(el2);
    for (const sc of shapes) {
      if (!hashesInDom.get(sc.hash))
        root.appendChild(renderShape3(sc));
    }
  }

  // node_modules/@lichess-org/chessground/dist/autoPieces.js
  function render2(state2, autoPieceEl) {
    const autoPieces = state2.drawable.autoShapes.filter((autoShape) => autoShape.piece);
    const autoPieceShapes = autoPieces.map((s) => {
      return {
        shape: s,
        hash: hash(s),
        current: false,
        pendingErase: false
      };
    });
    syncShapes(autoPieceShapes, autoPieceEl, (shape) => renderShape(state2, shape, state2.dom.bounds()));
  }
  function renderResized(state2) {
    const asWhite = whitePov(state2), posToTranslate2 = posToTranslate(state2.dom.bounds());
    let el = state2.dom.elements.autoPieces?.firstChild;
    while (el) {
      translateAndScale(el, posToTranslate2(key2pos(el.cgKey), asWhite), el.cgScale);
      el = el.nextSibling;
    }
  }
  function renderShape(state2, { shape, hash: hash2 }, bounds) {
    const orig = shape.orig;
    const role = shape.piece?.role;
    const color2 = shape.piece?.color;
    const scale = shape.piece?.scale;
    const pieceEl = createEl("piece", `${role} ${color2}`);
    pieceEl.setAttribute("cgHash", hash2);
    pieceEl.cgKey = orig;
    pieceEl.cgScale = scale;
    translateAndScale(pieceEl, posToTranslate(bounds)(key2pos(orig), whitePov(state2)), scale);
    return pieceEl;
  }
  var hash = (autoPiece) => [autoPiece.orig, autoPiece.piece?.role, autoPiece.piece?.color, autoPiece.piece?.scale].join(",");

  // node_modules/@lichess-org/chessground/dist/drop.js
  function drop(s, e) {
    if (!s.dropmode.active)
      return;
    unsetPremove(s);
    unsetPredrop(s);
    const piece = s.dropmode.piece;
    if (piece) {
      s.pieces.set("a0", piece);
      const position = eventPosition(e);
      const dest = position && getKeyAtDomPos(position, whitePov(s), s.dom.bounds());
      if (dest)
        dropNewPiece(s, "a0", dest);
    }
    s.dom.redraw();
  }

  // node_modules/@lichess-org/chessground/dist/events.js
  function bindBoard(s) {
    const boardEl = s.dom.elements.board;
    if (s.disableContextMenu || s.drawable.enabled) {
      boardEl.addEventListener("contextmenu", (e) => e.preventDefault());
    }
    if (s.viewOnly)
      return;
    const onStart = startDragOrDraw(s);
    boardEl.addEventListener("touchstart", onStart, {
      passive: false
    });
    boardEl.addEventListener("mousedown", onStart, {
      passive: false
    });
  }
  function bindDocument(s, onResize) {
    const unbinds = [];
    if ("ResizeObserver" in window) {
      const ro = new ResizeObserver(onResize);
      ro.observe(s.dom.elements.wrap);
      unbinds.push(() => ro.disconnect());
    } else
      unbinds.push(unbindable(document.body, "chessground.resize", onResize));
    if (!s.viewOnly) {
      const onmove = dragOrDraw(s, move2, move);
      const onend = dragOrDraw(s, end2, end);
      for (const ev of ["touchmove", "mousemove"])
        unbinds.push(unbindable(document, ev, onmove));
      for (const ev of ["touchend", "mouseup"])
        unbinds.push(unbindable(document, ev, onend));
      const onScroll = () => s.dom.bounds.clear();
      unbinds.push(unbindable(document, "scroll", onScroll, { capture: true, passive: true }));
      unbinds.push(unbindable(window, "resize", onScroll, { passive: true }));
    }
    return () => unbinds.forEach((f) => f());
  }
  function unbindable(el, eventName, callback, options) {
    el.addEventListener(eventName, callback, options);
    return () => el.removeEventListener(eventName, callback, options);
  }
  var startDragOrDraw = (s) => (e) => {
    if (s.draggable.current)
      cancel2(s);
    else if (s.drawable.current)
      cancel(s);
    else if (e.shiftKey || isRightButton(e)) {
      if (s.drawable.enabled)
        start(s, e);
    } else if (!s.viewOnly) {
      if (s.dropmode.active)
        drop(s, e);
      else
        start2(s, e);
    }
  };
  var dragOrDraw = (s, withDrag, withDraw) => (e) => {
    if (s.drawable.current) {
      if (s.drawable.enabled)
        withDraw(s, e);
    } else if (!s.viewOnly)
      withDrag(s, e);
  };

  // node_modules/@lichess-org/chessground/dist/render.js
  function render3(s) {
    const asWhite = whitePov(s), posToTranslate2 = posToTranslate(s.dom.bounds()), boardEl = s.dom.elements.board, pieces = s.pieces, curAnim = s.animation.current, anims = curAnim ? curAnim.plan.anims : /* @__PURE__ */ new Map(), fadings = curAnim ? curAnim.plan.fadings : /* @__PURE__ */ new Map(), curDrag = s.draggable.current, samePieces = /* @__PURE__ */ new Set(), movedPieces = /* @__PURE__ */ new Map(), desiredSquares = computeSquareClasses(s), availableSquares = /* @__PURE__ */ new Map();
    let k, el, pieceAtKey, elPieceName, anim2, fading, pMvdset, pMvd, sAvail;
    el = boardEl.firstChild;
    while (el) {
      k = el.cgKey;
      if (isPieceNode(el)) {
        pieceAtKey = pieces.get(k);
        anim2 = anims.get(k);
        fading = fadings.get(k);
        elPieceName = el.cgPiece;
        if (el.cgDragging && (!curDrag || curDrag.orig !== k)) {
          el.classList.remove("dragging");
          translate(el, posToTranslate2(key2pos(k), asWhite));
          el.cgDragging = false;
        }
        if (!fading && el.cgFading) {
          el.cgFading = false;
          el.classList.remove("fading");
        }
        if (pieceAtKey) {
          if (anim2 && el.cgAnimating && elPieceName === pieceNameOf(pieceAtKey)) {
            const pos = key2pos(k);
            pos[0] += anim2[2];
            pos[1] += anim2[3];
            el.classList.add("anim");
            translate(el, posToTranslate2(pos, asWhite));
          } else if (el.cgAnimating) {
            el.cgAnimating = false;
            el.classList.remove("anim");
            translate(el, posToTranslate2(key2pos(k), asWhite));
            if (s.addPieceZIndex)
              el.style.zIndex = posZIndex(key2pos(k), asWhite);
          }
          if (elPieceName === pieceNameOf(pieceAtKey) && (!fading || !el.cgFading))
            samePieces.add(k);
          else if (fading && elPieceName === pieceNameOf(fading)) {
            el.classList.add("fading");
            el.cgFading = true;
          } else
            appendValue(movedPieces, elPieceName, el);
        } else
          appendValue(movedPieces, elPieceName, el);
      } else if (isSquareNode(el)) {
        const cls = el.className;
        if (desiredSquares.get(k) === cls) {
          setVisible(el, true);
          desiredSquares.delete(k);
        } else
          appendValue(availableSquares, cls, el);
      }
      el = el.nextSibling;
    }
    for (const [sk, className] of desiredSquares) {
      sAvail = availableSquares.get(className)?.pop();
      const translation = posToTranslate2(key2pos(sk), asWhite);
      if (sAvail) {
        sAvail.cgKey = sk;
        if (s.jsHover)
          sAvail.dataset["key"] = sk;
        translate(sAvail, translation);
        setVisible(sAvail, true);
      } else {
        const squareNode = createEl("square", className);
        squareNode.cgKey = sk;
        if (s.jsHover)
          squareNode.dataset["key"] = sk;
        translate(squareNode, translation);
        boardEl.insertBefore(squareNode, boardEl.firstChild);
      }
    }
    for (const [, nodes] of availableSquares.entries()) {
      for (const node2 of nodes)
        setVisible(node2, false);
    }
    for (const [k2, p] of pieces) {
      anim2 = anims.get(k2);
      if (!samePieces.has(k2)) {
        pMvdset = movedPieces.get(pieceNameOf(p));
        pMvd = pMvdset && pMvdset.pop();
        if (pMvd) {
          pMvd.cgKey = k2;
          if (pMvd.cgFading) {
            pMvd.classList.remove("fading");
            pMvd.cgFading = false;
          }
          const pos = key2pos(k2);
          if (s.addPieceZIndex)
            pMvd.style.zIndex = posZIndex(pos, asWhite);
          if (anim2) {
            pMvd.cgAnimating = true;
            pMvd.classList.add("anim");
            pos[0] += anim2[2];
            pos[1] += anim2[3];
          }
          translate(pMvd, posToTranslate2(pos, asWhite));
        } else {
          const pieceName = pieceNameOf(p), pieceNode = createEl("piece", pieceName), pos = key2pos(k2);
          pieceNode.cgPiece = pieceName;
          pieceNode.cgKey = k2;
          if (anim2) {
            pieceNode.cgAnimating = true;
            pos[0] += anim2[2];
            pos[1] += anim2[3];
          }
          translate(pieceNode, posToTranslate2(pos, asWhite));
          if (s.addPieceZIndex)
            pieceNode.style.zIndex = posZIndex(pos, asWhite);
          boardEl.appendChild(pieceNode);
        }
      }
    }
    for (const nodes of movedPieces.values())
      removeNodes(s, nodes);
  }
  function renderResized2(s) {
    const asWhite = whitePov(s), posToTranslate2 = posToTranslate(s.dom.bounds());
    let el = s.dom.elements.board.firstChild;
    while (el) {
      if (isPieceNode(el) && !el.cgAnimating || isSquareNode(el)) {
        translate(el, posToTranslate2(key2pos(el.cgKey), asWhite));
      }
      el = el.nextSibling;
    }
  }
  function updateBounds(s) {
    const bounds = s.dom.elements.wrap.getBoundingClientRect();
    const container = s.dom.elements.container;
    const ratio = bounds.height / bounds.width;
    const width = Math.floor(bounds.width * window.devicePixelRatio / 8) * 8 / window.devicePixelRatio;
    const height = width * ratio;
    container.style.width = width + "px";
    container.style.height = height + "px";
    s.dom.bounds.clear();
    s.addDimensionsCssVarsTo?.style.setProperty("---cg-width", width + "px");
    s.addDimensionsCssVarsTo?.style.setProperty("---cg-height", height + "px");
  }
  var isPieceNode = (el) => el.tagName === "PIECE";
  var isSquareNode = (el) => el.tagName === "SQUARE";
  function removeNodes(s, nodes) {
    for (const node2 of nodes)
      s.dom.elements.board.removeChild(node2);
  }
  function posZIndex(pos, asWhite) {
    const minZ = 3;
    const rank2 = pos[1];
    const z = asWhite ? minZ + 7 - rank2 : minZ + rank2;
    return `${z}`;
  }
  var pieceNameOf = (piece) => `${piece.color} ${piece.role}`;
  var normalizeLastMoveStandardRookCastle = (s, k) => !!s.lastMove?.[1] && !s.pieces.has(s.lastMove[1]) && s.lastMove[0][0] === "e" && ["h", "a"].includes(s.lastMove[1][0]) && s.lastMove[0][1] === s.lastMove[1][1] && squaresBetween(...key2pos(s.lastMove[0]), ...key2pos(s.lastMove[1])).some((sq) => s.pieces.has(sq)) ? (k > s.lastMove[0] ? "g" : "c") + k[1] : k;
  function computeSquareClasses(s) {
    const squares = /* @__PURE__ */ new Map();
    if (s.lastMove && s.highlight.lastMove)
      for (const [i, k] of s.lastMove.entries())
        addSquare(squares, i === 1 ? normalizeLastMoveStandardRookCastle(s, k) : k, "last-move");
    if (s.check && s.highlight.check)
      addSquare(squares, s.check, "check");
    if (s.selected) {
      addSquare(squares, s.selected, "selected");
      if (s.movable.showDests) {
        for (const k of s.movable.dests?.get(s.selected) ?? [])
          addSquare(squares, k, "move-dest" + (s.pieces.has(k) ? " oc" : ""));
        for (const k of s.premovable.customDests?.get(s.selected) ?? s.premovable.dests ?? [])
          addSquare(squares, k, "premove-dest" + (s.pieces.has(k) ? " oc" : ""));
      }
    }
    const premove2 = s.premovable.current;
    if (premove2)
      for (const k of premove2)
        addSquare(squares, k, "current-premove");
    else if (s.predroppable.current)
      addSquare(squares, s.predroppable.current.key, "current-premove");
    const o = s.exploding;
    if (o)
      for (const k of o.keys)
        addSquare(squares, k, "exploding" + o.stage);
    if (s.highlight.custom) {
      s.highlight.custom.forEach((v, k) => {
        addSquare(squares, k, v);
      });
    }
    return squares;
  }
  function addSquare(squares, key, klass) {
    const classes = squares.get(key);
    if (classes)
      squares.set(key, `${classes} ${klass}`);
    else
      squares.set(key, klass);
  }
  function appendValue(map, key, value) {
    const arr = map.get(key);
    if (arr)
      arr.push(value);
    else
      map.set(key, [value]);
  }

  // node_modules/@lichess-org/chessground/dist/state.js
  function defaults() {
    return {
      pieces: read(initial),
      orientation: "white",
      turnColor: "white",
      coordinates: true,
      coordinatesOnSquares: false,
      ranksPosition: "right",
      autoCastle: true,
      viewOnly: false,
      disableContextMenu: false,
      addPieceZIndex: false,
      blockTouchScroll: false,
      touchIgnoreRadius: 1,
      pieceKey: false,
      trustAllEvents: false,
      jsHover: false,
      highlight: {
        lastMove: true,
        check: true
      },
      animation: {
        enabled: true,
        duration: 200
      },
      movable: {
        free: true,
        color: "both",
        showDests: true,
        events: {},
        rookCastle: true
      },
      premovable: {
        enabled: true,
        showDests: true,
        castle: true,
        additionalPremoveRequirements: (_) => true,
        events: {}
      },
      predroppable: {
        enabled: false,
        events: {}
      },
      draggable: {
        enabled: true,
        distance: 3,
        autoDistance: true,
        showGhost: true,
        deleteOnDropOff: false
      },
      dropmode: {
        active: false
      },
      selectable: {
        enabled: true
      },
      stats: {
        // on touchscreen, default to "tap-tap" moves
        // instead of drag
        dragged: !("ontouchstart" in window)
      },
      events: {},
      drawable: {
        enabled: true,
        // can draw
        visible: true,
        // can view
        defaultSnapToValidMove: true,
        eraseOnMovablePieceClick: true,
        shapes: [],
        autoShapes: [],
        brushes: {
          green: { key: "g", color: "#15781B", opacity: 1, lineWidth: 10 },
          red: { key: "r", color: "#882020", opacity: 1, lineWidth: 10 },
          blue: { key: "b", color: "#003088", opacity: 1, lineWidth: 10 },
          yellow: { key: "y", color: "#e68f00", opacity: 1, lineWidth: 10 },
          paleBlue: { key: "pb", color: "#003088", opacity: 0.4, lineWidth: 15 },
          paleGreen: { key: "pg", color: "#15781B", opacity: 0.4, lineWidth: 15 },
          paleRed: { key: "pr", color: "#882020", opacity: 0.4, lineWidth: 15 },
          paleGrey: {
            key: "pgr",
            color: "#4a4a4a",
            opacity: 0.35,
            lineWidth: 15
          },
          purple: { key: "purple", color: "#68217a", opacity: 0.65, lineWidth: 10 },
          pink: { key: "pink", color: "#ee2080", opacity: 0.5, lineWidth: 10 },
          white: { key: "white", color: "white", opacity: 1, lineWidth: 10 },
          paleWhite: { key: "pwhite", color: "white", opacity: 0.6, lineWidth: 10 },
          variation: { key: "variation", color: "white", opacity: 0.5, lineWidth: 12 }
        },
        prevSvgHash: ""
      },
      hold: timer()
    };
  }

  // node_modules/@lichess-org/chessground/dist/svg.js
  function createDefs() {
    const defs = createElement("defs");
    const filter = setAttributes(createElement("filter"), { id: "cg-filter-blur" });
    filter.appendChild(setAttributes(createElement("feGaussianBlur"), { stdDeviation: "0.013" }));
    defs.appendChild(filter);
    return defs;
  }
  function renderSvg(state2, els) {
    const d = state2.drawable, curD = d.current, cur = curD && curD.mouseSq ? curD : void 0, dests = /* @__PURE__ */ new Map(), bounds = state2.dom.bounds(), nonPieceAutoShapes = d.autoShapes.filter((autoShape) => !autoShape.piece);
    for (const s of d.shapes.concat(nonPieceAutoShapes).concat(cur ? [cur] : [])) {
      if (!s.dest)
        continue;
      const sources = dests.get(s.dest) ?? /* @__PURE__ */ new Set(), from = pos2user(orient(key2pos(s.orig), state2.orientation), bounds), to = pos2user(orient(key2pos(s.dest), state2.orientation), bounds);
      sources.add(angleToSlot(moveAngle(from, to)));
      dests.set(s.dest, sources);
    }
    const shapes = [];
    const pendingEraseIdx = cur ? d.shapes.findIndex((s) => sameEndpoints(s, cur) && sameColor(s, cur)) : -1;
    for (const [idx, s] of d.shapes.concat(nonPieceAutoShapes).entries()) {
      const isPendingErase = pendingEraseIdx !== -1 && pendingEraseIdx === idx;
      shapes.push({
        shape: s,
        current: false,
        pendingErase: isPendingErase,
        hash: shapeHash(s, isShort(s.dest, dests), false, bounds, isPendingErase, angleCount(s.dest, dests))
      });
    }
    if (cur && pendingEraseIdx === -1)
      shapes.push({
        shape: cur,
        current: true,
        hash: shapeHash(cur, isShort(cur.dest, dests), true, bounds, false, angleCount(cur.dest, dests)),
        pendingErase: false
      });
    const fullHash = shapes.map((sc) => sc.hash).join(";");
    if (fullHash === state2.drawable.prevSvgHash)
      return;
    state2.drawable.prevSvgHash = fullHash;
    syncDefs(d, shapes, els);
    syncShapes2(shapes, els, (s) => renderShape2(state2, s, d.brushes, dests, bounds));
  }
  function syncDefs(d, shapes, els) {
    for (const shapesEl of [els.shapes, els.shapesBelow]) {
      const defsEl = shapesEl.querySelector("defs");
      const thisPlane = shapes.filter((s) => shapesEl === els.shapesBelow === !!s.shape.below);
      const brushes2 = /* @__PURE__ */ new Map();
      for (const s of thisPlane.filter((s2) => s2.shape.dest && s2.shape.brush)) {
        const brush = makeCustomBrush(d.brushes[s.shape.brush], s.shape.modifiers);
        const { key, color: color2 } = hiliteOf(s.shape);
        if (key && color2)
          brushes2.set(key, { key, color: color2, opacity: 1, lineWidth: 1 });
        brushes2.set(brush.key, brush);
      }
      const keysInDom = /* @__PURE__ */ new Set();
      let el = defsEl.firstElementChild;
      while (el) {
        keysInDom.add(el.getAttribute("cgKey"));
        el = el.nextElementSibling;
      }
      for (const [key, brush] of brushes2.entries()) {
        if (!keysInDom.has(key))
          defsEl.appendChild(renderMarker(brush));
      }
    }
  }
  function syncShapes2(shapes, els, renderShape3) {
    for (const [shapesEl, customEl] of [
      [els.shapes, els.custom],
      [els.shapesBelow, els.customBelow]
    ]) {
      const [shapesG, customG] = [shapesEl, customEl].map((el) => el.querySelector("g"));
      const thisPlane = shapes.filter((s) => shapesEl === els.shapesBelow === !!s.shape.below);
      const hashesInDom = /* @__PURE__ */ new Map();
      for (const sc of thisPlane)
        hashesInDom.set(sc.hash, false);
      for (const root of [shapesG, customG]) {
        const toRemove = [];
        let el = root.firstElementChild, elHash;
        while (el) {
          elHash = el.getAttribute("cgHash");
          if (hashesInDom.has(elHash))
            hashesInDom.set(elHash, true);
          else
            toRemove.push(el);
          el = el.nextElementSibling;
        }
        for (const el2 of toRemove)
          root.removeChild(el2);
      }
      for (const sc of thisPlane.filter((s) => !hashesInDom.get(s.hash))) {
        for (const svg of renderShape3(sc)) {
          if (svg.isCustom)
            customG.appendChild(svg.el);
          else
            shapesG.appendChild(svg.el);
        }
      }
    }
  }
  function shapeHash({ orig, dest, brush, piece, modifiers, customSvg, label, below }, shorten, current2, bounds, pendingErase, angleCountOfDest) {
    return [
      bounds.width,
      bounds.height,
      current2,
      pendingErase && "pendingErase",
      angleCountOfDest,
      orig,
      dest,
      brush,
      shorten && "-",
      piece && pieceHash(piece),
      modifiers && modifiersHash(modifiers),
      customSvg && `custom-${textHash(customSvg.html)},${customSvg.center?.[0] ?? "o"}`,
      label && `label-${textHash(label.text)}`,
      below && "below"
    ].filter(Boolean).join(",");
  }
  var pieceHash = (piece) => [piece.color, piece.role, piece.scale].filter(Boolean).join(",");
  var modifiersHash = (m) => [m.lineWidth, m.hilite].filter(Boolean).join(",");
  function textHash(s) {
    let h = 0;
    for (let i = 0; i < s.length; i++) {
      h = (h << 5) - h + s.charCodeAt(i) >>> 0;
    }
    return h.toString();
  }
  function renderShape2(state2, { shape, current: current2, pendingErase, hash: hash2 }, brushes2, dests, bounds) {
    const from = pos2user(orient(key2pos(shape.orig), state2.orientation), bounds), to = shape.dest ? pos2user(orient(key2pos(shape.dest), state2.orientation), bounds) : from, brush = shape.brush && makeCustomBrush(brushes2[shape.brush], shape.modifiers), slots = dests.get(shape.dest), svgs = [];
    if (brush) {
      const el = setAttributes(createElement("g"), { cgHash: hash2 });
      svgs.push({ el });
      if (from[0] !== to[0] || from[1] !== to[1])
        el.appendChild(renderArrow(shape, brush, from, to, current2, isShort(shape.dest, dests), pendingErase));
      else
        el.appendChild(renderCircle(brushes2[shape.brush], from, current2, bounds, pendingErase, shape.modifiers?.hilite));
    }
    if (shape.label) {
      const label = shape.label;
      label.fill ?? (label.fill = shape.brush && brushes2[shape.brush].color);
      const corner = shape.brush ? void 0 : "tr";
      svgs.push({ el: renderLabel(label, hash2, from, to, slots, corner), isCustom: true });
    }
    if (shape.customSvg) {
      const on = shape.customSvg.center ?? "orig";
      const [x, y] = on === "label" ? labelCoords(from, to, slots).map((c) => c - 0.5) : on === "dest" ? to : from;
      const el = setAttributes(createElement("g"), { transform: `translate(${x},${y})`, cgHash: hash2 });
      el.innerHTML = `<svg width="1" height="1" viewBox="0 0 100 100">${shape.customSvg.html}</svg>`;
      svgs.push({ el, isCustom: true });
    }
    return svgs;
  }
  function renderCircle(brush, at, current2, bounds, pendingErase, hiliteColor) {
    const widths = circleWidth(), radius = (bounds.width + bounds.height) / (4 * Math.max(bounds.width, bounds.height));
    function renderOneCircle(isHilite) {
      return setAttributes(createElement("circle"), {
        stroke: isHilite ? hiliteColor : brush.color,
        "stroke-width": widths[current2 ? 0 : 1] * (isHilite ? 2 : 1),
        fill: "none",
        opacity: hiliteColor && !pendingErase ? 1 : opacity(brush, current2, pendingErase),
        cx: at[0],
        cy: at[1],
        r: radius - widths[1] / 2
      });
    }
    if (!hiliteColor)
      return renderOneCircle(false);
    const g = setAttributes(createElement("g"), { opacity: brush.opacity });
    const blurred = setAttributes(createElement("g"), { filter: "url(#cg-filter-blur)" });
    blurred.appendChild(renderOneCircle(true));
    g.appendChild(blurred);
    g.appendChild(renderOneCircle(false));
    return g;
  }
  function renderArrow(s, brush, from, to, current2, shorten, pendingErase) {
    function renderLine(isHilite) {
      const m = arrowMargin(shorten && !current2), dx = to[0] - from[0], dy = to[1] - from[1], angle = Math.atan2(dy, dx), xo = Math.cos(angle) * m, yo = Math.sin(angle) * m;
      const hilite = hiliteOf(s);
      return setAttributes(createElement("line"), {
        stroke: isHilite ? hilite.color : brush.color,
        "stroke-width": lineWidth(brush, current2) * (isHilite ? 1.14 : 1),
        "stroke-linecap": "round",
        "marker-end": `url(#arrowhead-${isHilite ? hilite.key : brush.key})`,
        opacity: s.modifiers?.hilite && !pendingErase ? 1 : opacity(brush, current2, pendingErase),
        x1: from[0],
        y1: from[1],
        x2: to[0] - xo,
        y2: to[1] - yo
      });
    }
    if (!s.modifiers?.hilite)
      return renderLine(false);
    const g = setAttributes(createElement("g"), { opacity: brush.opacity });
    const blurred = setAttributes(createElement("g"), { filter: "url(#cg-filter-blur)" });
    blurred.appendChild(filterBox(from, to));
    blurred.appendChild(renderLine(true));
    g.appendChild(blurred);
    g.appendChild(renderLine(false));
    return g;
  }
  function renderMarker(brush) {
    const marker = setAttributes(createElement("marker"), {
      id: "arrowhead-" + brush.key,
      orient: "auto",
      overflow: "visible",
      markerWidth: 4,
      markerHeight: 4,
      refX: brush.key.startsWith("hilite") ? 1.86 : 2.05,
      refY: 2
    });
    marker.appendChild(setAttributes(createElement("path"), {
      d: "M0,0 V4 L3,2 Z",
      fill: brush.color
    }));
    marker.setAttribute("cgKey", brush.key);
    return marker;
  }
  function renderLabel(label, hash2, from, to, slots, corner) {
    const labelSize = 0.4, fontSize = labelSize * 0.75 ** label.text.length, at = labelCoords(from, to, slots), cornerOff = corner === "tr" ? 0.4 : 0, g = setAttributes(createElement("g"), {
      transform: `translate(${at[0] + cornerOff},${at[1] - cornerOff})`,
      cgHash: hash2
    });
    g.appendChild(setAttributes(createElement("circle"), {
      r: labelSize / 2,
      "fill-opacity": corner ? 1 : 0.8,
      "stroke-opacity": corner ? 1 : 0.7,
      "stroke-width": 0.03,
      fill: label.fill ?? "#666",
      stroke: "white"
    }));
    const labelEl = setAttributes(createElement("text"), {
      "font-size": fontSize,
      "font-family": "Noto Sans",
      "text-anchor": "middle",
      fill: "white",
      y: 0.13 * 0.75 ** label.text.length
    });
    labelEl.innerHTML = label.text;
    g.appendChild(labelEl);
    return g;
  }
  var orient = (pos, color2) => color2 === "white" ? pos : [7 - pos[0], 7 - pos[1]];
  var mod = (n, m) => (n % m + m) % m;
  var rotateAngleSlot = (slot, steps) => mod(slot + steps, 16);
  var anyTwoCloserThan90Degrees = (slots) => [...slots].some((slot) => [-3, -2, -1, 1, 2, 3].some((i) => slots.has(rotateAngleSlot(slot, i))));
  var isShort = (dest, dests) => !!dest && dests.has(dest) && anyTwoCloserThan90Degrees(dests.get(dest));
  var createElement = (tagName) => document.createElementNS("http://www.w3.org/2000/svg", tagName);
  var angleCount = (dest, dests) => dest && dests.has(dest) ? dests.get(dest).size : 0;
  function setAttributes(el, attrs) {
    for (const key in attrs) {
      if (Object.prototype.hasOwnProperty.call(attrs, key))
        el.setAttribute(key, attrs[key]);
    }
    return el;
  }
  var makeCustomBrush = (base, modifiers) => !modifiers ? base : {
    color: base.color,
    opacity: Math.round(base.opacity * 10) / 10,
    lineWidth: Math.round(modifiers.lineWidth || base.lineWidth),
    key: [base.key, modifiers.lineWidth].filter(Boolean).join("")
  };
  var circleWidth = () => [3 / 64, 4 / 64];
  var lineWidth = (brush, current2) => (brush.lineWidth || 10) * (current2 ? 0.85 : 1) / 64;
  function hiliteOf(shape) {
    const hilite = shape.modifiers?.hilite;
    return { key: hilite && `hilite-${hilite.replace("#", "")}`, color: hilite };
  }
  var opacity = (brush, current2, pendingErase) => (brush.opacity || 1) * (pendingErase ? 0.6 : current2 ? 0.9 : 1);
  var arrowMargin = (shorten) => (shorten ? 20 : 10) / 64;
  function pos2user(pos, bounds) {
    const xScale = Math.min(1, bounds.width / bounds.height);
    const yScale = Math.min(1, bounds.height / bounds.width);
    return [(pos[0] - 3.5) * xScale, (3.5 - pos[1]) * yScale];
  }
  function filterBox(from, to) {
    const box = {
      from: [Math.floor(Math.min(from[0], to[0])), Math.floor(Math.min(from[1], to[1]))],
      to: [Math.ceil(Math.max(from[0], to[0])), Math.ceil(Math.max(from[1], to[1]))]
    };
    return setAttributes(createElement("rect"), {
      x: box.from[0],
      y: box.from[1],
      width: box.to[0] - box.from[0],
      height: box.to[1] - box.from[1],
      fill: "none",
      stroke: "none"
    });
  }
  var angleToSlot = (angle) => mod(Math.round(angle * 8 / Math.PI), 16);
  var moveAngle = (from, to) => Math.atan2(to[1] - from[1], to[0] - from[0]) + Math.PI;
  var dist = (from, to) => Math.sqrt([from[0] - to[0], from[1] - to[1]].reduce((acc, x) => acc + x * x, 0));
  function labelCoords(from, to, slots) {
    let mag = dist(from, to);
    const angle = moveAngle(from, to);
    if (slots) {
      mag -= 33 / 64;
      if (anyTwoCloserThan90Degrees(slots)) {
        mag -= 10 / 64;
        const slot = angleToSlot(angle);
        if (slot & 1 && [-1, 1].some((s) => slots.has(rotateAngleSlot(slot, s))))
          mag -= 0.4;
      }
    }
    return [from[0] - Math.cos(angle) * mag, from[1] - Math.sin(angle) * mag].map((c) => c + 0.5);
  }

  // node_modules/@lichess-org/chessground/dist/wrap.js
  function renderWrap(element, s) {
    element.innerHTML = "";
    element.classList.add("cg-wrap");
    for (const c of colors)
      element.classList.toggle("orientation-" + c, s.orientation === c);
    element.classList.toggle("manipulable", !s.viewOnly);
    const container = createEl("cg-container");
    element.appendChild(container);
    const board = createEl("cg-board");
    container.appendChild(board);
    let shapesBelow;
    let shapes;
    let customBelow;
    let custom;
    let autoPieces;
    if (s.drawable.visible) {
      [shapesBelow, shapes] = ["cg-shapes-below", "cg-shapes"].map((cls) => svgContainer(cls, true));
      [customBelow, custom] = ["cg-custom-below", "cg-custom-svgs"].map((cls) => svgContainer(cls, false));
      autoPieces = createEl("cg-auto-pieces");
      container.appendChild(shapesBelow);
      container.appendChild(customBelow);
      container.appendChild(shapes);
      container.appendChild(custom);
      container.appendChild(autoPieces);
    }
    if (s.coordinates) {
      const orientClass = s.orientation === "black" ? " black" : "";
      const ranksPositionClass = s.ranksPosition === "left" ? " left" : "";
      if (s.coordinatesOnSquares) {
        const rankN = s.orientation === "white" ? (i) => i + 1 : (i) => 8 - i;
        files.forEach((f, i) => container.appendChild(renderCoords(ranks.map((r) => f + r), "squares rank" + rankN(i) + orientClass + ranksPositionClass, i % 2 === 0 ? "black" : "white")));
      } else {
        container.appendChild(renderCoords(ranks, "ranks" + orientClass + ranksPositionClass, s.ranksPosition === "right" === (s.orientation === "white") ? "white" : "black"));
        container.appendChild(renderCoords(files, "files" + orientClass, opposite(s.orientation)));
      }
    }
    let ghost;
    if (!s.viewOnly && s.draggable.enabled && s.draggable.showGhost) {
      ghost = createEl("piece", "ghost");
      setVisible(ghost, false);
      container.appendChild(ghost);
    }
    return { board, container, wrap: element, ghost, shapes, shapesBelow, custom, customBelow, autoPieces };
  }
  function svgContainer(cls, isShapes) {
    const svg = setAttributes(createElement("svg"), {
      class: cls,
      viewBox: isShapes ? "-4 -4 8 8" : "-3.5 -3.5 8 8",
      preserveAspectRatio: "xMidYMid slice",
      style: "color-scheme:light only"
    });
    if (isShapes)
      svg.appendChild(createDefs());
    svg.appendChild(createElement("g"));
    return svg;
  }
  function renderCoords(elems, className, firstColor) {
    const el = createEl("coords", className);
    let f;
    elems.forEach((elem, i) => {
      const light = i % 2 === (firstColor === "white" ? 0 : 1);
      f = createEl("coord", `coord-${light ? "light" : "dark"}`);
      f.textContent = elem;
      el.appendChild(f);
    });
    return el;
  }

  // node_modules/@lichess-org/chessground/dist/chessground.js
  function Chessground(element, config) {
    const maybeState = defaults();
    configure(maybeState, config || {});
    function redrawAll() {
      const prevUnbind = "dom" in maybeState ? maybeState.dom.unbind : void 0;
      const elements = renderWrap(element, maybeState), bounds = memo(() => elements.board.getBoundingClientRect()), redrawNow = (skipSvg) => {
        render3(state2);
        if (elements.autoPieces)
          render2(state2, elements.autoPieces);
        if (!skipSvg && elements.shapes)
          renderSvg(state2, elements);
      }, onResize = () => {
        updateBounds(state2);
        renderResized2(state2);
        if (elements.autoPieces)
          renderResized(state2);
      };
      const state2 = maybeState;
      state2.dom = {
        elements,
        bounds,
        redraw: debounceRedraw(redrawNow),
        redrawNow,
        unbind: prevUnbind
      };
      state2.drawable.prevSvgHash = "";
      updateBounds(state2);
      redrawNow(false);
      bindBoard(state2);
      if (!prevUnbind)
        state2.dom.unbind = bindDocument(state2, onResize);
      state2.events.insert?.(elements);
      return state2;
    }
    return start3(redrawAll(), redrawAll);
  }
  function debounceRedraw(redrawNow) {
    let redrawing = false;
    return () => {
      if (redrawing)
        return;
      redrawing = true;
      requestAnimationFrame(() => {
        redrawNow();
        redrawing = false;
      });
    };
  }

  // src/material.ts
  var roles2 = {
    p: "pawn",
    n: "knight",
    b: "bishop",
    r: "rook",
    q: "queen",
    k: "king"
  };
  var charToRole = (c) => roles2[c.toLowerCase()];
  function getMaterialDiff(chess) {
    const diff2 = {
      white: { king: 0, queen: 0, rook: 0, bishop: 0, knight: 0, pawn: 0 },
      black: { king: 0, queen: 0, rook: 0, bishop: 0, knight: 0, pawn: 0 }
    };
    if (chess) {
      const fenLike = chess.split(" ")[0];
      for (let i = 0, part = 0; i < fenLike.length && part < 8; i++) {
        const ch = fenLike[i];
        const lower = ch.toLowerCase();
        const role = charToRole(ch);
        if (role) {
          const color2 = ch === lower ? "black" : "white";
          const them = diff2[opposite(color2)];
          if (them[role] > 0) them[role]--;
          else diff2[color2][role]++;
        } else if (ch === "[" || ch === " ") break;
        else if (ch === "/") part++;
      }
    }
    return diff2;
  }
  function getScore(diff2) {
    return (diff2.white.queen - diff2.black.queen) * 9 + (diff2.white.rook - diff2.black.rook) * 5 + (diff2.white.bishop - diff2.black.bishop) * 3 + (diff2.white.knight - diff2.black.knight) * 3 + (diff2.white.pawn - diff2.black.pawn);
  }

  // src/engine.js
  var version = defaultVersion;
  function selectEngine(next) {
    if (version === next) return;
    workerPath(next);
    cancel3();
    stopWorker();
    version = next;
  }
  var worker;
  var state = "stopped";
  var active;
  var queued;
  var pending;
  function clearJob(job) {
    if (!job) return;
    clearTimeout(job.alarm);
    clearTimeout(job.delivery);
  }
  function sample(job) {
    return job.legal[Math.floor(Math.random() * job.legal.length)];
  }
  function deliver(job, move3, failed) {
    if (pending !== job) return;
    clearTimeout(job.alarm);
    const wait = Math.max(
      0,
      Math.min(job.limit / 2, 440) - performance.now() + job.start
    );
    job.delivery = setTimeout(() => {
      if (pending !== job) return;
      pending = void 0;
      job.cb(move3, failed);
    }, wait);
  }
  function stopWorker() {
    worker?.terminate();
    worker = void 0;
    active = void 0;
    queued = void 0;
    state = "stopped";
  }
  function failWorker(w) {
    if (w && worker !== w) return;
    const job = pending;
    stopWorker();
    if (job && !job.delivery) deliver(job, sample(job), true);
  }
  function begin(job) {
    if (pending !== job || !worker || state !== "ready") return;
    queued = void 0;
    active = job;
    state = "searching";
    try {
      worker.postMessage("setoption name Skill Level value " + job.skill);
      worker.postMessage(
        "position startpos" + (job.moves.length ? " moves " + job.moves.join(" ") : "")
      );
      worker.postMessage("go depth " + job.depth + " movetime " + job.ms);
    } catch {
      failWorker(worker);
    }
  }
  function ready() {
    state = "ready";
    if (queued && pending === queued) begin(queued);
    else queued = void 0;
  }
  function startWorker() {
    if (worker) return;
    try {
      const w = worker = new Worker(workerPath(version));
      state = "starting";
      w.onerror = () => failWorker(w);
      w.onmessage = ({ data }) => {
        if (worker !== w || typeof data !== "string") return;
        if (data === "uciok") {
          try {
            w.postMessage("setoption name Hash value 16");
            w.postMessage("isready");
            state = "syncing";
          } catch {
            failWorker(w);
          }
        } else if (data === "readyok") {
          ready();
        } else if (data.startsWith("bestmove ")) {
          const job = active;
          active = void 0;
          if (!job) return;
          if (!job.cancelled && pending === job) {
            const move3 = data.split(" ")[1];
            const valid = job.legal.includes(move3);
            deliver(job, valid ? move3 : sample(job), !valid);
          }
          state = "syncing";
          try {
            w.postMessage("isready");
          } catch {
            failWorker(w);
          }
        }
      };
      w.postMessage("uci");
    } catch {
      failWorker();
    }
  }
  function cancel3() {
    const job = pending;
    pending = void 0;
    queued = void 0;
    clearJob(job);
    if (!active) return;
    active.cancelled = true;
    if (state === "searching") {
      state = "stopping";
      try {
        worker.postMessage("stop");
      } catch {
        failWorker(worker);
      }
    }
  }
  function search(moves, legal, level, cb, limit = 2e3) {
    cancel3();
    const normalizedLevel = Math.max(1, Math.min(10, Math.trunc(level) || 1));
    const normalizedLimit = Number.isFinite(limit) ? Math.max(0, limit) : 2e3;
    const job = pending = {
      moves: [...moves],
      legal: [...legal],
      cb,
      limit: normalizedLimit,
      start: performance.now(),
      cancelled: false
    };
    const randomChance = [0, 0.88, 0.58, 0.34, 0.16, 0.055, 0, 0, 0, 0, 0][normalizedLevel];
    if (!job.legal.length) return deliver(job, void 0, true);
    if (Math.random() < randomChance) return deliver(job, sample(job), false);
    job.skill = [0, 0, 0, 0, 1, 3, 6, 9, 13, 17, 20][normalizedLevel];
    job.depth = [0, 1, 1, 2, 3, 4, 6, 8, 11, 15, 24][normalizedLevel];
    job.ms = Math.max(
      30,
      Math.min(
        job.limit,
        [0, 80, 90, 100, 125, 170, 220, 330, 450, 680, 1200][normalizedLevel]
      )
    );
    job.alarm = setTimeout(
      () => {
        if (pending === job) failWorker(worker);
      },
      Math.max(6e3, job.ms + 4e3)
    );
    startWorker();
    if (state === "ready") begin(job);
    else queued = job;
  }

  // src/lan-sync.js
  var validMove = (move3) => typeof move3 === "string" && /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(move3);
  var decode = (move3) => ({
    from: move3.slice(0, 2),
    to: move3.slice(2, 4),
    promotion: move3[4]
  });
  function applyReplay(game2, line2, message) {
    if (!message || !Number.isInteger(message.base) || message.base < 0 || typeof message.full !== "boolean" || typeof message.ready !== "boolean" || !["w", "b"].includes(message.side) || typeof message.result !== "string" || !Array.isArray(message.moves) || message.moves.length > 1e4 || !message.moves.every(validMove))
      return { status: "invalid" };
    if (message.full && message.base !== 0) return { status: "invalid" };
    if (!message.full && message.base !== line2.length)
      return { status: "mismatch" };
    const nextGame = message.full ? new Chess() : game2, nextLine = message.full ? [] : line2;
    let applied = 0;
    try {
      for (const move3 of message.moves) {
        nextLine.push(nextGame.move(decode(move3)));
        applied++;
      }
    } catch {
      if (!message.full)
        for (let i = 0; i < applied; i++) {
          nextGame.undo();
          nextLine.pop();
        }
      return { status: "invalid" };
    }
    return { status: "ok", game: nextGame, line: nextLine };
  }

  // node_modules/lucide/dist/esm/defaultAttributes.mjs
  var defaultAttributes = {
    xmlns: "http://www.w3.org/2000/svg",
    width: 24,
    height: 24,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": 2,
    "stroke-linecap": "round",
    "stroke-linejoin": "round"
  };

  // node_modules/lucide/dist/esm/createElement.mjs
  var createSVGElement = ([tag, attrs, children]) => {
    const element = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.keys(attrs).forEach((name2) => {
      if (attrs[name2] != null) {
        element.setAttribute(name2, String(attrs[name2]));
      }
    });
    if (children?.length) {
      children.forEach((child) => {
        const childElement = createSVGElement(child);
        element.appendChild(childElement);
      });
    }
    return element;
  };
  var createElement2 = (iconNode, customAttrs = {}) => {
    const tag = "svg";
    const attrs = {
      ...defaultAttributes,
      ...customAttrs
    };
    return createSVGElement([tag, attrs, iconNode]);
  };

  // node_modules/lucide/dist/esm/shared/src/utils/mergeClasses.mjs
  var mergeClasses = (...classes) => {
    const tokens = /* @__PURE__ */ new Set();
    for (const cls of classes) {
      if (typeof cls !== "string") continue;
      for (const token of cls.split(/\s+/)) {
        if (token) tokens.add(token);
      }
    }
    return [...tokens].join(" ");
  };

  // node_modules/lucide/dist/esm/shared/src/utils/hasA11yProp.mjs
  var hasA11yProp = (props) => {
    if (props == null || typeof props !== "object") {
      return false;
    }
    for (const prop in props) {
      if (Object.prototype.hasOwnProperty.call(props, prop) && (prop.startsWith("aria-") || prop === "role" || prop === "title") && props[prop] != null) {
        return true;
      }
    }
    return false;
  };

  // node_modules/lucide/dist/esm/shared/src/utils/toCamelCase.mjs
  var toCamelCase = (string) => {
    let out = "";
    let upperNext = false;
    for (const ch of string) {
      if (ch === "-" || ch === "_" || ch <= " ") {
        upperNext = out.length > 0;
        continue;
      }
      if (out.length === 0) {
        out += ch.toLowerCase();
      } else {
        out += upperNext ? ch.toUpperCase() : ch;
      }
      upperNext = false;
    }
    return out;
  };

  // node_modules/lucide/dist/esm/shared/src/utils/toPascalCase.mjs
  var toPascalCase = (string) => {
    const camelCase = toCamelCase(string);
    return camelCase.charAt(0).toUpperCase() + camelCase.slice(1);
  };

  // node_modules/lucide/dist/esm/replaceElement.mjs
  var getAttrs = (element) => Array.from(element.attributes).reduce((attrs, attr) => {
    attrs[attr.name] = attr.value;
    return attrs;
  }, {});
  var getClassNames = (attrs) => {
    if (typeof attrs === "string") return attrs.split(" ").filter(Boolean);
    if (!attrs || !attrs.class) return [];
    if (attrs.class && typeof attrs.class === "string") {
      return attrs.class.split(" ").filter(Boolean);
    }
    if (attrs.class && Array.isArray(attrs.class)) {
      return attrs.class.filter(Boolean);
    }
    return [];
  };
  var replaceElement = (element, { nameAttr, icons: icons2, attrs }) => {
    const iconName = element.getAttribute(nameAttr);
    if (iconName == null) return;
    const ComponentName = toPascalCase(iconName);
    const iconNode = icons2[ComponentName];
    if (!iconNode) {
      return console.warn(
        `${element.outerHTML} icon name was not found in the provided icons object.`
      );
    }
    const elementAttrs = getAttrs(element);
    const ariaProps = hasA11yProp(elementAttrs) || hasA11yProp(attrs) ? {} : { "aria-hidden": "true" };
    const iconAttrs = {
      ...defaultAttributes,
      "data-lucide": iconName,
      ...ariaProps,
      ...attrs,
      ...elementAttrs
    };
    const elementClassNames = getClassNames(elementAttrs);
    const className = getClassNames(attrs);
    const classNames = mergeClasses(
      "lucide",
      `lucide-${iconName}`,
      ...elementClassNames,
      ...className
    );
    if (classNames) {
      Object.assign(iconAttrs, {
        class: classNames
      });
    }
    const svgElement = createElement2(iconNode, iconAttrs);
    return element.parentNode?.replaceChild(svgElement, element);
  };

  // node_modules/lucide/dist/esm/icons/arrow-down-up.mjs
  var ArrowDownUp = [
    ["path", { d: "m3 16 4 4 4-4" }],
    ["path", { d: "M7 20V4" }],
    ["path", { d: "m21 8-4-4-4 4" }],
    ["path", { d: "M17 4v16" }]
  ];

  // node_modules/lucide/dist/esm/icons/book-open.mjs
  var BookOpen = [
    ["path", { d: "M12 5v16" }],
    [
      "path",
      {
        d: "M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z"
      }
    ]
  ];

  // node_modules/lucide/dist/esm/icons/bot.mjs
  var Bot = [
    ["path", { d: "M12 8V4H8" }],
    ["rect", { width: "16", height: "12", x: "4", y: "8", rx: "2" }],
    ["path", { d: "M2 14h2" }],
    ["path", { d: "M20 14h2" }],
    ["path", { d: "M15 13v2" }],
    ["path", { d: "M9 13v2" }]
  ];

  // node_modules/lucide/dist/esm/icons/check.mjs
  var Check = [["path", { d: "M20 6 9 17l-5-5" }]];

  // node_modules/lucide/dist/esm/icons/chess-knight.mjs
  var ChessKnight = [
    ["path", { d: "M5 20a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z" }],
    [
      "path",
      {
        d: "M16.5 18c1-2 2.5-5 2.5-9a7 7 0 0 0-7-7H6.635a1 1 0 0 0-.768 1.64L7 5l-2.32 5.802a2 2 0 0 0 .95 2.526l2.87 1.456"
      }
    ],
    ["path", { d: "m15 5 1.425-1.425" }],
    ["path", { d: "m17 8 1.53-1.53" }],
    ["path", { d: "M9.713 12.185 7 18" }]
  ];

  // node_modules/lucide/dist/esm/icons/chevron-down.mjs
  var ChevronDown = [["path", { d: "m6 9 6 6 6-6" }]];

  // node_modules/lucide/dist/esm/icons/chevron-left.mjs
  var ChevronLeft = [["path", { d: "m15 18-6-6 6-6" }]];

  // node_modules/lucide/dist/esm/icons/chevron-right.mjs
  var ChevronRight = [["path", { d: "m9 18 6-6-6-6" }]];

  // node_modules/lucide/dist/esm/icons/chevrons-left.mjs
  var ChevronsLeft = [
    ["path", { d: "m11 17-5-5 5-5" }],
    ["path", { d: "m18 17-5-5 5-5" }]
  ];

  // node_modules/lucide/dist/esm/icons/chevrons-right.mjs
  var ChevronsRight = [
    ["path", { d: "m6 17 5-5-5-5" }],
    ["path", { d: "m13 17 5-5-5-5" }]
  ];

  // node_modules/lucide/dist/esm/icons/circle-question-mark.mjs
  var CircleQuestionMark = [
    ["circle", { cx: "12", cy: "12", r: "10" }],
    ["path", { d: "M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5" }],
    ["path", { d: "M12 17h.01" }]
  ];

  // node_modules/lucide/dist/esm/icons/clock-3.mjs
  var Clock3 = [
    ["circle", { cx: "12", cy: "12", r: "10" }],
    ["path", { d: "M12 6v6h4" }]
  ];

  // node_modules/lucide/dist/esm/icons/copy.mjs
  var Copy = [
    ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2" }],
    ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" }]
  ];

  // node_modules/lucide/dist/esm/icons/download.mjs
  var Download = [
    ["path", { d: "M12 15V3" }],
    ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }],
    ["path", { d: "m7 10 5 5 5-5" }]
  ];

  // node_modules/lucide/dist/esm/icons/flag.mjs
  var Flag = [
    [
      "path",
      {
        d: "M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528"
      }
    ]
  ];

  // node_modules/lucide/dist/esm/icons/infinity.mjs
  var Infinity = [
    ["path", { d: "M6 16c5 0 7-8 12-8a4 4 0 0 1 0 8c-5 0-7-8-12-8a4 4 0 1 0 0 8" }]
  ];

  // node_modules/lucide/dist/esm/icons/lightbulb.mjs
  var Lightbulb = [
    [
      "path",
      {
        d: "M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"
      }
    ],
    ["path", { d: "M9 18h6" }],
    ["path", { d: "M10 22h4" }]
  ];

  // node_modules/lucide/dist/esm/icons/list-ordered.mjs
  var ListOrdered = [
    ["path", { d: "M11 5h10" }],
    ["path", { d: "M11 12h10" }],
    ["path", { d: "M11 19h10" }],
    ["path", { d: "M4 4h1v5" }],
    ["path", { d: "M4 9h2" }],
    ["path", { d: "M6.5 20H3.4c0-1 2.6-1.925 2.6-3.5a1.5 1.5 0 0 0-2.6-1.02" }]
  ];

  // node_modules/lucide/dist/esm/icons/maximize-2.mjs
  var Maximize2 = [
    ["path", { d: "M15 3h6v6" }],
    ["path", { d: "m21 3-7 7" }],
    ["path", { d: "m3 21 7-7" }],
    ["path", { d: "M9 21H3v-6" }]
  ];

  // node_modules/lucide/dist/esm/icons/minimize-2.mjs
  var Minimize2 = [
    ["path", { d: "m14 10 7-7" }],
    ["path", { d: "M20 10h-6V4" }],
    ["path", { d: "m3 21 7-7" }],
    ["path", { d: "M4 14h6v6" }]
  ];

  // node_modules/lucide/dist/esm/icons/moon.mjs
  var Moon = [
    [
      "path",
      {
        d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"
      }
    ]
  ];

  // node_modules/lucide/dist/esm/icons/pause.mjs
  var Pause = [
    ["rect", { x: "14", y: "3", width: "5", height: "18", rx: "1" }],
    ["rect", { x: "5", y: "3", width: "5", height: "18", rx: "1" }]
  ];

  // node_modules/lucide/dist/esm/icons/play.mjs
  var Play = [
    [
      "path",
      { d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" }
    ]
  ];

  // node_modules/lucide/dist/esm/icons/plus.mjs
  var Plus = [
    ["path", { d: "M5 12h14" }],
    ["path", { d: "M12 5v14" }]
  ];

  // node_modules/lucide/dist/esm/icons/rotate-ccw-clock.mjs
  var RotateCcwClock = [
    ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" }],
    ["path", { d: "M3 3v5h5" }],
    ["path", { d: "M12 7v5l4 2" }]
  ];

  // node_modules/lucide/dist/esm/icons/scale.mjs
  var Scale = [
    ["path", { d: "M12 3v18" }],
    ["path", { d: "m19 8 3 8a5 5 0 0 1-6 0zV7" }],
    ["path", { d: "M3 7h1a17 17 0 0 0 8-2 17 17 0 0 0 8 2h1" }],
    ["path", { d: "m5 8 3 8a5 5 0 0 1-6 0zV7" }],
    ["path", { d: "M7 21h10" }]
  ];

  // node_modules/lucide/dist/esm/icons/settings.mjs
  var Settings = [
    [
      "path",
      {
        d: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"
      }
    ],
    ["circle", { cx: "12", cy: "12", r: "3" }]
  ];

  // node_modules/lucide/dist/esm/icons/sun.mjs
  var Sun = [
    ["circle", { cx: "12", cy: "12", r: "4" }],
    ["path", { d: "M12 2v2" }],
    ["path", { d: "M12 20v2" }],
    ["path", { d: "m4.93 4.93 1.41 1.41" }],
    ["path", { d: "m17.66 17.66 1.41 1.41" }],
    ["path", { d: "M2 12h2" }],
    ["path", { d: "M20 12h2" }],
    ["path", { d: "m6.34 17.66-1.41 1.41" }],
    ["path", { d: "m19.07 4.93-1.41 1.41" }]
  ];

  // node_modules/lucide/dist/esm/icons/undo-2.mjs
  var Undo2 = [
    ["path", { d: "M9 14 4 9l5-5" }],
    ["path", { d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11" }]
  ];

  // node_modules/lucide/dist/esm/icons/user-round.mjs
  var UserRound = [
    ["circle", { cx: "12", cy: "8", r: "5" }],
    ["path", { d: "M20 21a8 8 0 0 0-16 0" }]
  ];

  // node_modules/lucide/dist/esm/icons/users.mjs
  var Users = [
    ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" }],
    ["path", { d: "M16 3.128a4 4 0 0 1 0 7.744" }],
    ["path", { d: "M22 21v-2a4 4 0 0 0-3-3.87" }],
    ["circle", { cx: "9", cy: "7", r: "4" }]
  ];

  // node_modules/lucide/dist/esm/icons/volume-2.mjs
  var Volume2 = [
    [
      "path",
      {
        d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"
      }
    ],
    ["path", { d: "M16 9a5 5 0 0 1 0 6" }],
    ["path", { d: "M19.364 18.364a9 9 0 0 0 0-12.728" }]
  ];

  // node_modules/lucide/dist/esm/icons/volume-x.mjs
  var VolumeX = [
    [
      "path",
      {
        d: "M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298z"
      }
    ],
    ["path", { d: "m16.5 14.5 5-5" }],
    ["path", { d: "m16.5 9.5 5 5" }]
  ];

  // node_modules/lucide/dist/esm/icons/wifi.mjs
  var Wifi = [
    ["path", { d: "M12 20h.01" }],
    ["path", { d: "M2 8.82a15 15 0 0 1 20 0" }],
    ["path", { d: "M5 12.859a10 10 0 0 1 14 0" }],
    ["path", { d: "M8.5 16.429a5 5 0 0 1 7 0" }]
  ];

  // node_modules/lucide/dist/esm/icons/x.mjs
  var X = [
    ["path", { d: "M18 6 6 18" }],
    ["path", { d: "m6 6 12 12" }]
  ];

  // node_modules/lucide/dist/esm/lucide.mjs
  var createIcons = ({
    icons: icons2 = {},
    nameAttr = "data-lucide",
    attrs = {},
    root = document,
    inTemplates
  } = {}) => {
    if (!Object.values(icons2).length) {
      throw new Error(
        "Please provide an icons object.\nIf you want to use all the icons you can import it like:\n `import { createIcons, icons } from 'lucide';\nlucide.createIcons({icons});`"
      );
    }
    if (typeof root === "undefined") {
      throw new Error("`createIcons()` only works in a browser environment.");
    }
    const elementsToReplace = Array.from(root.querySelectorAll(`[${nameAttr}]`));
    elementsToReplace.forEach((element) => replaceElement(element, { nameAttr, icons: icons2, attrs }));
    if (inTemplates) {
      const templates = Array.from(root.querySelectorAll("template"));
      templates.forEach(
        (template) => createIcons({
          icons: icons2,
          nameAttr,
          attrs,
          root: template.content,
          inTemplates
        })
      );
    }
    if (nameAttr === "data-lucide") {
      const deprecatedElements = root.querySelectorAll("[icon-name]");
      if (deprecatedElements.length > 0) {
        console.warn(
          "[Lucide] Some icons were found with the now deprecated icon-name attribute. These will still be replaced for backwards compatibility, but will no longer be supported in v1.0 and you should switch to data-lucide"
        );
        Array.from(deprecatedElements).forEach(
          (element) => replaceElement(element, { nameAttr: "icon-name", icons: icons2, attrs })
        );
      }
    }
  };

  // src/game.js
  var icons = {
    Sun,
    Moon,
    Pause,
    Play,
    History: RotateCcwClock,
    Clock3,
    Scale,
    Maximize2,
    Minimize2,
    Check,
    Settings,
    CircleHelp: CircleQuestionMark,
    Plus,
    ListOrdered,
    Download,
    ChevronsLeft,
    ChevronLeft,
    ChevronRight,
    ChevronsRight,
    Undo2,
    Lightbulb,
    ArrowDownUp,
    Flag,
    Bot,
    UserRound,
    Volume2,
    VolumeX,
    Infinite: Infinity,
    ChevronDown,
    X,
    Users,
    Wifi,
    Copy,
    ChessKnight,
    BookOpen
  };
  var $ = (id) => document.getElementById(id);
  var click = (id, f) => $(id).onclick = f;
  var icon = (name2) => '<i data-i="' + name2 + '"></i>';
  function drawIcons() {
    createIcons({ icons, nameAttr: "data-i", attrs: { "stroke-width": 1.8 } });
    document.querySelectorAll("button[title]").forEach((b) => b.setAttribute("aria-label", b.title));
  }
  var dialog = $("dialog");
  var params = new URLSearchParams(location.hash.slice(1));
  var desk = params.get("desktop");
  var join = params.get("join");
  var full = (c) => c === "w" ? "white" : "black";
  var name = (c) => c === "w" ? "White" : "Black";
  var other = (c) => c === "w" ? "b" : "w";
  var labels = {
    cpu: "vs Computer",
    local: "Pass & play",
    lan: "LAN match",
    review: "Game review"
  };
  var strengths = [
    "",
    "Rookie",
    "Novice",
    "Casual",
    "Club",
    "Skilled",
    "Advanced",
    "Expert",
    "Master",
    "Elite",
    "Maximum"
  ];
  var presets = {
    0: "Unlimited",
    "1+0": "1 min",
    "3+2": "3 min + 2 sec",
    "5+0": "5 min",
    "10+0": "10 min",
    "15+10": "15 min + 10 sec",
    "30+0": "30 min"
  };
  var themes2 = {
    Walnut: ["#efd0ac", "#b88866", "#472618", "#653c26", "#936042"],
    Maple: ["#fae5bc", "#c69558", "#633e22", "#8e5e30", "#bd874f"],
    Rosewood: ["#f1ceaf", "#9c5945", "#381713", "#5d2821", "#894738"],
    Olive: ["#e4dfbc", "#8a906d", "#2a3223", "#424b35", "#686f50"],
    Ebony: ["#e1d9c9", "#767371", "#201f1d", "#353332", "#55514e"],
    Cherry: ["#ffdeb2", "#b06042", "#411c18", "#803525", "#c66f44"],
    Teak: ["#f6ddad", "#997144", "#402619", "#77512e", "#bc9254"],
    Carrara: ["#f5f2eb", "#95a5af", "#3e505b", "#596876", "#b1c4ca"],
    Onyx: ["#e7dcca", "#506064", "#192129", "#2b383f", "#708080"],
    Midnight: ["#e2e5f1", "#7986ab", "#212533", "#323951", "#515876"],
    Forest: ["#e7ebd4", "#749686", "#273c33", "#304b3d", "#516b5d"],
    Glacier: ["#d8e9ee", "#6190a5", "#263d4d", "#354e60", "#53758c"],
    Lilac: ["#ece3f0", "#9982ad", "#32243b", "#523f60", "#795881"]
  };
  var finishes = Object.keys(themes2).slice(0, 7);
  var pieceDir = () => prefs.pieces === "Silhouette" ? "silhouette" : prefs.pieces === "Classic" ? "pieces" : "turned";
  function chooseTheme(theme) {
    prefs.theme = theme;
    style();
    save();
  }
  function swatches() {
    for (const key of finishes) {
      const btn = document.createElement("button");
      btn.title = tr(key);
      btn.dataset.wood = key;
      const [light, dark, , frame2] = themes2[key];
      btn.style.setProperty("--sw1", light);
      btn.style.setProperty("--sw2", dark);
      btn.style.setProperty("--sw3", frame2);
      btn.innerHTML = "<span>" + icon("Check") + "</span>";
      btn.onclick = () => chooseTheme(key);
      $("swatches").append(btn);
    }
  }
  function focusBoard() {
    const on = document.body.classList.toggle("focus");
    $("focus").title = tr(on ? "Exit focus mode (B)" : "Focus mode (B)");
    $("focus").innerHTML = icon(on ? "Minimize2" : "Maximize2");
    $("focus").setAttribute("aria-pressed", String(on));
    window.scrollTo(0, 0);
    fitBoard();
    drawIcons();
    requestAnimationFrame(() => cg.redrawAll());
  }
  function paintLastMove(m) {
    const layer = $("lastArrow");
    layer.style.display = !m || !prefs.arrow ? "none" : "block";
    if (!m || !prefs.arrow) return;
    const xy = (square) => {
      const file2 = square.charCodeAt(0) - 97, rank2 = Number(square[1]) - 1;
      return face === "w" ? [50 + 100 * file2, 750 - 100 * rank2] : [750 - 100 * file2, 50 + 100 * rank2];
    };
    const [x, y] = xy(m.from), [tx, ty] = xy(m.to);
    const dx = tx - x, dy = ty - y, angle = Math.atan2(dy, dx) * 180 / Math.PI;
    const distance = Math.hypot(dx, dy), end4 = distance - (dy > 0 ? 40 : 36);
    const base = end4 - 24;
    $("shaft").setAttribute(
      "d",
      "M0 -4.5 H" + base + " V-15 L" + end4 + " 0 L" + base + " 15 V4.5 H0 A4.5 4.5 0 0 1 0 -4.5Z"
    );
    $("shaft").setAttribute(
      "transform",
      "translate(" + x + " " + y + ") rotate(" + angle + ")"
    );
  }
  var display = sanitizeDisplay();
  var loaded = false;
  var paused = false;
  var lastTick = "";
  var offer = 0;
  var again = 0;
  var round = 0;
  var analyzer = evaluator(() => prefs.engine);
  var drawEngine = evaluator(() => prefs.engine);
  var studying = false;
  var analysisKey = "";
  var scores = [];
  var grades = [];
  var prefs = {
    engine: defaultVersion,
    locale: "en",
    level: 3,
    premove: true,
    evalBar: true,
    pack: "Wood",
    mix: {},
    tick: false,
    warning: true,
    theme: "Walnut",
    pieces: "Carved",
    arrow: true,
    grain: true,
    design: 2,
    sound: true,
    volume: 65,
    coords: true,
    dots: true,
    rotate: false
  };
  var library = [];
  var saved = null;
  var book = {};
  var game = new Chess();
  var mode = "cpu";
  var side = "w";
  var face = "w";
  var result = "";
  var cursor = 0;
  var line = [];
  var pace = "0";
  var clock = [0, 0];
  var mark = 0;
  var stamps = [];
  var busy = false;
  var recordId = "";
  var room = "";
  var ready2 = false;
  var socket;
  var network = "";
  var retry = 0;
  var tipTimer;
  var archived = null;
  var saveQueue = Promise.resolve();
  var lastSavedData = "";
  var frame = document.querySelector(".frame");
  function fitBoard() {
    const rect = frame.getBoundingClientRect(), ratio = window.devicePixelRatio || 1;
    const extent = rect.width * ratio;
    const size = 8 * Math.round(extent * 0.95 / 8);
    const offset = (extent - size) / 2;
    const shift = prefs.coords ? extent * 0.0113 : 0;
    const px = (n) => n / ratio + "px";
    const s = $("surface").style;
    s.width = px(size);
    s.left = px(
      Math.round(rect.left * ratio + offset + shift) - rect.left * ratio
    );
    s.top = px(Math.round(rect.top * ratio + offset - shift) - rect.top * ratio);
  }
  fitBoard();
  new ResizeObserver(fitBoard).observe(frame);
  window.addEventListener("resize", fitBoard);
  var cg = Chessground($("board"), {
    movable: { free: false, rookCastle: false, events: { after: userMove2 } },
    premovable: { enabled: false },
    disableContextMenu: true,
    animation: { duration: 190 },
    draggable: { showGhost: true }
  });
  document.addEventListener("walnut64:displaychange", (event) => {
    display = sanitizeDisplay(event.detail);
    if (loaded) save();
    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : display.animation;
    if (Number.isInteger(duration) && duration >= 0 && duration <= 600) {
      cg.set({ animation: { duration } });
      cg.set({ animation: { enabled: duration >= 70 } });
    }
  });
  var turn = () => game.turn();
  var atEnd = () => cursor === line.length;
  var human = () => mode === "local" || mode === "cpu" && turn() === side || mode === "lan" && turn() === side && ready2;
  var uci = (m) => m.from + m.to + (m.promotion || "");
  var decode2 = (s) => ({
    from: s.slice(0, 2),
    to: s.slice(2, 4),
    promotion: s[4]
  });
  function tip(t) {
    clearTimeout(tipTimer);
    $("toast").textContent = tr(t);
    $("toast").classList.add("show");
    tipTimer = setTimeout(() => $("toast").classList.remove("show"), 2600);
  }
  function sound(id) {
    playSound(prefs, id);
  }
  async function api(op, body, signal) {
    const r = await fetch("/api?action=" + op, {
      method: "POST",
      headers: { "X-Desk": desk },
      signal,
      body
    });
    if (!r.ok) throw Error("Could not " + op.split("&")[0]);
    return r.json();
  }
  function snapshot() {
    return {
      mode,
      paused,
      side,
      pace,
      level: prefs.level,
      engine: prefs.engine,
      clock: [...clock],
      stamps: [...stamps],
      moves: line.map(uci),
      result,
      date: Date.now(),
      id: recordId
    };
  }
  function save() {
    if (!desk) return;
    if (mode === "cpu" || mode === "local")
      if (line.length && !result) {
        const next = { ...snapshot(), clock: times() };
        if (saved?.id === recordId) next.date = saved.date;
        saved = next;
      } else saved = null;
    const data = JSON.stringify({ prefs, display, library, saved });
    if (data === lastSavedData) return;
    lastSavedData = data;
    saveQueue = saveQueue.then(() => api("save", data)).catch(() => {
      if (lastSavedData === data) lastSavedData = "";
      tip("Could not save to this PC");
    });
  }
  setInterval(() => {
    if (desk && mark && !result) save();
  }, 15e3);
  function modal(title, html, after, locked = false) {
    if (dialog.open) dialog.close();
    dialog.innerHTML = '<div class="row heading"><h2>' + title + "</h2>" + (locked ? "" : '<button class="flat" id="dismiss" title="Close">' + icon("X") + "</button>") + "</div>" + html;
    localize(dialog);
    if (!locked) click("dismiss", () => dialog.close());
    dialog.oncancel = (e) => {
      if (locked) e.preventDefault();
    };
    dialog.onclick = (e) => {
      if (!locked && e.target === dialog) {
        const r = dialog.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
          dialog.close();
      }
    };
    drawIcons();
    dialog.showModal();
    after?.();
  }
  function range(id, n) {
    const v = $(id);
    v.value = n;
    v.style.setProperty("--fill", 100 * (n - v.min) / (v.max - v.min) + "%");
  }
  function language(n) {
    return tr(strengths[n]) + " \xB7 " + n + "/10";
  }
  function style() {
    const css = document.documentElement.style, colors2 = themes2[prefs.theme];
    css.setProperty("--light", colors2[0]);
    css.setProperty("--dark", colors2[1]);
    ["--rimDark", "--rimMid", "--rimLight"].forEach(
      (k, i) => css.setProperty(k, colors2[i + 2])
    );
    document.body.classList.toggle(
      "plain",
      !prefs.grain || !finishes.includes(prefs.theme)
    );
    document.body.dataset.set = prefs.pieces;
    document.body.classList.toggle(
      "marble",
      ["Carrara", "Onyx"].includes(prefs.theme)
    );
    document.body.classList.toggle("classic", prefs.pieces === "Classic");
    document.body.classList.toggle("noCoords", !prefs.coords);
    fitBoard();
    $("finishLabel").textContent = tr(prefs.theme);
    for (const b of $("swatches").children)
      b.setAttribute("aria-pressed", String(b.dataset.wood === prefs.theme));
    $("badge").textContent = tr("Lv") + " " + prefs.level;
    $("audio").innerHTML = icon(prefs.sound ? "Volume2" : "VolumeX");
    $("audio").title = tr(prefs.sound ? "Mute sound" : "Enable sound");
    $("focus").title = tr(
      document.body.classList.contains("focus") ? "Exit focus mode (B)" : "Focus mode (B)"
    );
    $("archive").hidden = !desk;
    drawIcons();
  }
  function updateLevel() {
    $("badge").textContent = tr("Lv") + " " + prefs.level;
    range("level", prefs.level);
    $("value").textContent = language(prefs.level);
    document.querySelectorAll(".botLevel").forEach((el) => el.textContent = tr("Level") + " " + prefs.level);
  }
  function showPlayer(id, c, fen) {
    const bot2 = mode === "cpu" && c !== side;
    const who = bot2 ? "Stockfish " + prefs.engine : mode === "local" || mode === "review" ? name(c) : c === side ? "You" : "Opponent";
    const diff2 = getMaterialDiff(fen), delta = getScore(diff2) * (c === "w" ? 1 : -1);
    const captures = document.createElement("div");
    captures.className = "captures";
    for (const [r, p] of Object.entries({
      pawn: "P",
      knight: "N",
      bishop: "B",
      rook: "R",
      queen: "Q"
    }))
      for (let count = line.slice(0, cursor).filter((m) => m.color === c && m.captured === p.toLowerCase()).length; count > 0; count--) {
        const piece = document.createElement("img");
        piece.src = pieceDir() + "/" + other(c) + p + ".svg";
        piece.alt = tr(r[0].toUpperCase() + r.slice(1));
        piece.title = tr("Captured") + " \xB7 " + piece.alt;
        captures.append(piece);
      }
    if (delta > 0) {
      const advantage = document.createElement("span");
      advantage.textContent = "+" + delta;
      captures.append(advantage);
    }
    $(id).classList.toggle(
      "active",
      !paused && !result && turn() === c && atEnd() && (mode !== "lan" || ready2)
    );
    const avatar = document.createElement("div");
    avatar.className = "avatar " + (c === "w" ? "w" : "b");
    const king2 = document.createElement("img");
    king2.src = pieceDir() + "/" + (c === "w" ? "w" : "b") + "K.svg";
    king2.alt = "";
    avatar.append(king2);
    const playerName = document.createElement("div");
    playerName.className = "playerName";
    playerName.textContent = archived?.players?.[full(c)] ?? tr(who);
    if (bot2) {
      const level = document.createElement("span");
      level.className = "tag botLevel";
      playerName.append(level);
    }
    const details = document.createElement("div");
    details.append(playerName, captures);
    const spacer = document.createElement("div");
    spacer.className = "span";
    const clock2 = document.createElement("div");
    clock2.className = "clock";
    clock2.id = "clock" + (c === "w" ? "w" : "b");
    if (pace === "0") {
      const infinite = document.createElement("i");
      infinite.dataset.i = "Infinite";
      clock2.append(infinite);
    }
    $(id).replaceChildren(avatar, details, spacer, clock2);
  }
  function times() {
    const v = [...clock];
    if (mark && !result && pace !== "0")
      v[turn() === "w" ? 0 : 1] -= performance.now() - mark;
    return v;
  }
  function clocks() {
    if (pace === "0") {
      if ($("activeTime").textContent !== "\u221E") $("activeTime").textContent = "\u221E";
      if ($("activeTime").className !== "infinite")
        $("activeTime").className = "infinite";
      return;
    }
    if ($("activeTime").classList.contains("infinite"))
      $("activeTime").classList.remove("infinite");
    const v = times();
    for (const [i, c] of ["w", "b"].entries()) {
      let sec = Math.ceil(Math.max(0, v[i]) / 1e3);
      const el = $("clock" + c);
      if (!el) continue;
      const text = String(Math.floor(sec / 60)).padStart(2, "0") + ":" + String(sec % 60).padStart(2, "0");
      if (el.textContent !== text) el.textContent = text;
      if (mark && turn() === c && sec > 0 && lastTick !== c + sec) {
        lastTick = c + sec;
        if (sec === 10 && prefs.warning) sound("LowTime");
        else if (prefs.tick) sound("Tick");
      }
      if (el.classList.contains("low") !== sec <= 10)
        el.classList.toggle("low", sec <= 10);
      if (c === turn()) {
        if ($("activeTime").textContent !== text)
          $("activeTime").textContent = text;
        if ($("activeTime").classList.contains("low") !== sec <= 10)
          $("activeTime").classList.toggle("low", sec <= 10);
      }
    }
    if (mode !== "lan" && !result && Math.min(...v) <= 0) {
      mark = 0;
      clock = v.map((time) => Math.max(0, time));
      const winner = other(turn());
      const pieces = game.board().flat().filter((p) => p?.color === winner && p.type !== "k");
      end3(
        pieces.length ? name(winner) + " wins \xB7 Time expired" : "Draw \xB7 Time expired against a lone king"
      );
    }
  }
  setInterval(clocks, 100);
  function showMoves() {
    const list = $("moves");
    let str = "", opening = "", key = "";
    for (let i = 0; i < line.length; i++) {
      if (i < cursor && i < 60) {
        key += (i ? " " : "") + line[i].san;
        if (book[key]) opening = book[key].join(" \xB7 ");
      }
      if (i % 2 === 0)
        str += '<div class="moveRow"><span>' + (i / 2 + 1) + ".</span>";
      str += '<button data-ply="' + (i + 1) + '" class="' + (i + 1 === cursor ? "on" : "") + '">' + line[i].san + "</button>";
      if (i % 2 === 1 || i === line.length - 1) str += "</div>";
    }
    $("opening").textContent = opening;
    $("opening").title = opening;
    list.innerHTML = str || '<div class="empty">' + icon("ChessKnight") + tr(
      mode === "lan" && !ready2 ? "Waiting for players" : "Make your first move"
    ) + "</div>";
    $("first").disabled = $("prev").disabled = cursor === 0;
    $("last").disabled = $("next").disabled = atEnd();
    $("export").disabled = !line.length;
    requestAnimationFrame(() => {
      const el = list.querySelector(".on");
      if (!el) list.scrollTop = 0;
      else {
        const y = el.getBoundingClientRect().top - list.getBoundingClientRect().top;
        if (y < 0) list.scrollTop += y - 4;
        else if (y + 32 > list.clientHeight)
          list.scrollTop += y + 32 - list.clientHeight;
      }
    });
  }
  function render4() {
    let pos = game;
    if (!atEnd()) pos = new Chess(cursor ? line[cursor - 1].after : void 0);
    const m = line[cursor - 1], fen = pos.fen();
    const live = atEnd() && !result && !paused && !busy;
    const playable = live && human();
    const queue = live && !human() && prefs.premove && (mode === "cpu" || mode === "lan" && ready2);
    if (!live || !prefs.premove) cg.cancelPremove();
    document.body.classList.toggle("mate", pos.isCheckmate());
    document.body.classList.toggle("paused", paused);
    $("surface").dataset.paused = tr("Paused \xB7 Press P to resume");
    const dests = /* @__PURE__ */ new Map();
    if (playable)
      for (const x of pos.moves({ verbose: true })) {
        if (!dests.has(x.from)) dests.set(x.from, []);
        dests.get(x.from).push(x.to);
      }
    cg.set({
      fen,
      orientation: full(face),
      turnColor: full(pos.turn()),
      lastMove: m && [m.from, m.to],
      check: pos.inCheck(),
      selected: void 0,
      premovable: {
        enabled: queue || playable && prefs.premove,
        showDests: prefs.dots
      },
      movable: {
        color: playable ? full(turn()) : queue ? full(side) : void 0,
        dests,
        showDests: prefs.dots
      },
      drawable: { autoShapes: [] }
    });
    paintLastMove(m);
    paintNames();
    showPlayer("top", other(face), fen);
    showPlayer("bottom", face, fen);
    $("lastText").textContent = m ? tr("Last move") + "  " + Math.ceil(cursor / 2) + (m.color === "b" ? "..." : ". ") + m.san : tr("Starting position");
    const advantage = getScore(getMaterialDiff(fen));
    $("score").textContent = advantage ? tr(advantage > 0 ? "White" : "Black") + " +" + Math.abs(advantage) : tr("Even");
    $("badge").hidden = mode !== "cpu";
    $("preset").textContent = tr(presets[pace] || pace);
    $("statusBar").classList.toggle("waiting", !human() || !!result || !atEnd());
    $("matchTitle").innerHTML = tr(labels[mode]) + (desk ? icon("ChevronDown") : "");
    $("status").textContent = paused ? tr("Paused") : !atEnd() ? tr("Review") + " \xB7 " + cursor + " / " + line.length : result ? tr(result.split(" \xB7 ")[0]) : mode === "lan" && !ready2 ? tr(network) : tr(
      mode === "local" ? name(turn()) + " to move" : human() ? "Your move" : mode === "cpu" ? "Thinking\u2026" : "Opponent\u2019s turn"
    ) + (game.inCheck() ? " \xB7 " + tr("Check") : "");
    $("mode").disabled = !desk;
    $("difficulty").hidden = mode !== "cpu";
    $("info").replaceChildren();
    if (mode === "review")
      $("info").textContent = result.split(" \xB7 ").map((s) => tr(s)).join(" \xB7 ");
    if (mode === "lan") {
      $("info").textContent = room && !ready2 ? tr("Send the invitation to a friend on the same Wi-Fi.") : tr("You play " + name(side)) + " \xB7 " + tr(presets[pace] || pace);
      if (room) {
        const b = document.createElement("button");
        b.innerHTML = icon("Copy") + tr("Invite link");
        b.onclick = invite;
        $("info").append(b);
      }
    }
    $("new").hidden = !desk;
    $("undo").disabled = paused || mode === "lan" || mode === "review" || !line.length || mode === "cpu" && side === "b" && line.length === 1 || !!result;
    $("hint").disabled = !playable || mode === "lan";
    $("resign").disabled = paused || !!result || !atEnd() || mode === "lan" && socket?.readyState !== 1;
    updateLevel();
    showMoves();
    updateActions();
    updateStudy();
    drawIcons();
    clocks();
    if (playable && cg.state.premovable.current)
      queueMicrotask(() => cg.playPremove());
  }
  function review(n) {
    cursor = Math.min(line.length, Math.max(0, n));
    render4();
    if (atEnd()) bot();
  }
  function outcome() {
    if (game.isCheckmate()) return name(other(turn())) + " wins \xB7 Checkmate";
    if (game.isStalemate()) return "Draw \xB7 Stalemate";
    if (game.isThreefoldRepetition()) return "Draw \xB7 Threefold repetition";
    if (game.isInsufficientMaterial()) return "Draw \xB7 Insufficient material";
    if (game.isDrawByFiftyMoves()) return "Draw \xB7 Fifty-move rule";
    return "";
  }
  function storeRecord() {
    if (!desk || !line.length || mode === "review") return;
    const item = snapshot();
    library = [item, ...library.filter((v) => v.id !== item.id)].slice(0, 50);
  }
  function end3(reason) {
    if (result) return;
    cancel3();
    busy = false;
    clock = times();
    mark = 0;
    paused = false;
    drawEngine.cancel();
    result = reason;
    cursor = line.length;
    storeRecord();
    save();
    render4();
    sound("Checkmate");
    const [a, b] = reason.split(" \xB7 ");
    modal(
      a,
      "<p>" + tr(b) + " \xB7 " + moveCount(Math.ceil(line.length / 2)) + '</p><div class="actions"><button id="look">Review board</button>' + (line.length ? '<button class="primary" id="analyzeGame">Analyze game</button>' : "") + '<button id="again">Rematch</button></div>',
      () => {
        click("look", () => dialog.close());
        if (line.length)
          click("analyzeGame", () => {
            dialog.close();
            study(true);
          });
        click("again", rematch);
      }
    );
  }
  function moveAudio(m) {
    sound(game.inCheck() ? "Check" : m.captured ? "Capture" : "Move");
  }
  function play(input) {
    if (result || paused) return;
    const vals = times(), i = turn() === "w" ? 0 : 1;
    if (pace !== "0" && vals[i] <= 0) {
      clocks();
      return;
    }
    const m = game.move(input);
    stamps.push([...clock]);
    clock = vals;
    if (pace !== "0") {
      clock[i] += 1e3 * Number(pace.split("+")[1]);
      mark = performance.now();
    }
    line.push(m);
    cursor = line.length;
    if (mode === "local" && prefs.rotate) face = turn();
    capture(m);
    if (outcome()) {
      end3(outcome());
      return;
    }
    moveAudio(m);
    render4();
    save();
    bot();
  }
  function userMove2(from, to) {
    if (paused || !atEnd() || result || !human() || busy) {
      render4();
      return;
    }
    const choices = game.moves({ square: from, verbose: true }).filter((x) => x.to === to);
    if (!choices.length) {
      render4();
      return;
    }
    function commit(m) {
      cancel3();
      if (mode === "lan") {
        if (!ready2) {
          render4();
          return;
        }
        busy = true;
        send({ move: uci(m) });
        return;
      }
      play(decode2(uci(m)));
    }
    if (choices.length === 1) return commit(choices[0]);
    modal(
      "Promote pawn",
      '<div class="pick" id="promote">' + ["q", "r", "b", "n"].map(
        (p, i) => '<button title="' + ["Queen", "Rook", "Bishop", "Knight"][i] + '" id="pick' + p + '"><img alt="' + p + '" src="' + pieceDir() + "/" + turn() + p.toUpperCase() + '.svg"></button>'
      ).join("") + "</div>",
      () => {
        for (const m of choices)
          click("pick" + m.promotion, () => {
            dialog.close();
            commit(m);
          });
      },
      true
    );
  }
  function bot() {
    if (paused || !atEnd() || mode !== "cpu" || human() || result) return;
    const position = game, fen = game.fen(), moves = line.map(uci).join(" ");
    const legal = game.moves({ verbose: true }).map(uci);
    if (!legal.length) {
      const reason = outcome();
      if (reason) end3(reason);
      return;
    }
    search(
      moves ? moves.split(" ") : [],
      legal,
      prefs.level,
      (u, failed) => {
        if (game !== position || paused || mode !== "cpu" || result || !atEnd() || game.fen() !== fen || line.map(uci).join(" ") !== moves)
          return;
        if (failed) tip("Engine unavailable. Played a random legal move.");
        play(decode2(u));
      },
      pace === "0" ? 2e3 : Math.min(1600, times()[turn() === "w" ? 0 : 1] / 8)
    );
  }
  function hint() {
    if ($("hint").disabled) return;
    $("hint").disabled = true;
    const position = game, fen = game.fen();
    search(
      line.map(uci),
      game.moves({ verbose: true }).map(uci),
      10,
      (u, failed) => {
        if (game !== position || !atEnd() || game.fen() !== fen || result || mode === "lan") {
          $("hint").disabled = !(atEnd() && !result && human() && !busy && mode !== "lan");
          return;
        }
        $("hint").disabled = false;
        if (failed) return tip("The engine could not find a hint.");
        cg.setAutoShapes([
          { orig: u.slice(0, 2), dest: u.slice(2, 4), brush: "green" }
        ]);
        tip(
          tr("Try") + " " + u.slice(0, 2) + " \u2192 " + u.slice(2, 4) + (u[4] ? " = " + u[4].toUpperCase() : "")
        );
      },
      320
    );
  }
  function undo() {
    if ($("undo").disabled) return;
    cancel3();
    cg.cancelPremove();
    do {
      game.undo();
      line.pop();
      clock = stamps.pop();
    } while (mode === "cpu" && !human() && line.length);
    mark = pace !== "0" && line.length ? performance.now() : 0;
    if (mode === "local" && prefs.rotate) face = turn();
    review(line.length);
    sound("Move");
    save();
  }
  function reset(k, s, t = "0", record = null, nextLevel = prefs.level, nextEngine = prefs.engine) {
    const wantsRecord = !!record;
    clearAnalysis();
    cg.cancelPremove();
    round = offer = again = 0;
    lastTick = "";
    cancel3();
    if (socket) {
      socket.onclose = socket.onmessage = null;
      socket.close();
      socket = null;
    }
    if (room && k !== "lan")
      api("close").catch(() => tip("Restart the app to close the room."));
    room = "";
    ready2 = false;
    busy = false;
    network = "Connecting\u2026";
    retry = 0;
    if (mode !== "review" && !result && line.length) {
      if (mode !== "lan") clock = times();
      if (!record || record.id !== recordId) storeRecord();
    }
    if (k === "lan" || k === "review") saved = null;
    paused = false;
    mode = k;
    side = face = s;
    pace = t;
    prefs.level = nextLevel;
    game = new Chess();
    line = [];
    result = "";
    archived = null;
    recordId = String(Date.now());
    clock = [0, 0].map(() => Number(t.split("+")[0]) * 6e4);
    stamps = [];
    mark = 0;
    if (record) {
      record = sanitizeRecord(record);
      const replay = new Chess(), replayLine = [];
      try {
        if (!record) throw new Error("Invalid saved game");
        for (const u of record.moves) replayLine.push(replay.move(decode2(u)));
      } catch {
        record = null;
      }
      if (record) {
        game = replay;
        line = replayLine;
      }
    }
    if (record) {
      if (mode === "review") {
        result = record.result || "Unfinished \xB7 Saved position";
        archived = record;
      } else {
        recordId = record.id;
        stamps = record.stamps.map((v) => [...v]);
        clock = [...record.clock];
        prefs.level = record.level;
        library = library.filter((x) => x.id !== record.id);
        paused = !!record.paused;
        if (!paused && pace !== "0" && line.length) mark = performance.now();
      }
    }
    if (record && !result && outcome()) {
      result = outcome();
      storeRecord();
    }
    if (mode === "cpu")
      prefs.engine = record ? record.engine || "17.1" : nextEngine;
    selectEngine(prefs.engine);
    cursor = line.length;
    if (dialog.open) dialog.close();
    render4();
    save();
    bot();
    return !wantsRecord || !!record;
  }
  function enginePicker() {
    return '<label for="engineVersion">Chess engine</label><select id="engineVersion">' + versions.map(
      (v) => '<option value="' + v + '"' + (v === prefs.engine ? " selected" : "") + ">Stockfish " + v + "</option>"
    ).join("") + "</select>";
  }
  function switchEngine(version2) {
    if (version2 === prefs.engine || !versions.includes(version2)) return;
    const resumeStudy = studying;
    clearAnalysis();
    prefs.engine = version2;
    selectEngine(version2);
    render4();
    if (resumeStudy) study(true);
    save();
    bot();
  }
  function setup() {
    if (!desk) return;
    let type = mode === "review" ? "cpu" : mode, s = type === "local" ? "w" : side, t = pace, n = prefs.level;
    modal(
      "New game",
      '<div class="pick" id="types">' + [
        ["cpu", "Bot", "Computer"],
        ["local", "Users", "Pass & play"],
        ["lan", "Wifi", "LAN"]
      ].map(
        ([k, i, text]) => '<button data-v="' + k + '">' + icon(i) + text + "</button>"
      ).join("") + '</div><div id="cpuSetup">' + enginePicker() + '<div class="row"><label for="strength">Difficulty</label><output id="strengthLabel"></output></div><input id="strength" type="range" min="1" max="10"></div><div id="chooseSide"><label>Play as</label><div class="pick" id="sides"><button data-v="w">White</button><button data-v="r">Random</button><button data-v="b">Black</button></div></div><div id="timeSetup"><label for="pace">Time control</label><select id="pace">' + Object.keys(presets).map((p) => '<option value="' + p + '">' + presets[p] + "</option>").join("") + '<option value="custom">Custom\u2026</option></select><div id="customTime" class="row" hidden><label>Minutes<input id="minutes" type="number" min="1" max="180" required></label><label>Increment (sec)<input id="increment" type="number" min="0" max="120" required></label></div></div><div id="lanSetup"><label for="ip">Host address</label><select id="ip"></select><p id="networkTip">Use a trusted private network. Your friend opens the link in a browser. The host keeps both clocks.</p></div><p id="warning"></p><button class="primary" id="start"></button>',
      () => {
        function group(id, v, change) {
          for (const e of $(id).children) {
            e.classList.toggle("chosen", v === e.dataset.v);
            e.onclick = () => {
              change(e.dataset.v);
              refresh();
            };
          }
        }
        function refresh() {
          group("types", type, (v) => type = v);
          group("sides", s, (v) => s = v);
          $("cpuSetup").hidden = type !== "cpu";
          $("chooseSide").hidden = type === "local";
          $("customTime").hidden = $("pace").value !== "custom";
          $("lanSetup").hidden = type !== "lan";
          range("strength", n);
          $("strengthLabel").textContent = language(n);
          $("start").textContent = tr(
            type === "lan" ? "Create invitation" : "Start game"
          );
          $("start").disabled = type === "lan" && !$("ip").value;
          $("warning").textContent = tr(
            mode === "lan" ? "Starting a new game closes the current room." : line.length && !result && mode !== "review" ? "The current position will be kept in My games." : ""
          );
        }
        $("strength").oninput = (e) => {
          n = +e.target.value;
          range("strength", n);
          $("strengthLabel").textContent = language(n);
        };
        $("pace").value = presets[t] ? t : "custom";
        const [mins, inc] = (t === "0" ? "10+0" : t).split("+");
        $("minutes").value = mins;
        $("increment").value = inc;
        $("pace").onchange = refresh;
        refresh();
        const ips = $("ip");
        api("addresses").then((list) => {
          if ($("ip") !== ips) return;
          list.sort(
            (a, b) => Number(b.startsWith("192.168.")) - Number(a.startsWith("192.168."))
          );
          for (const ip of list) ips.add(new Option(ip, ip));
          if (!list.length)
            $("networkTip").textContent = tr(
              "Connect to a private Wi-Fi or Ethernet network first."
            );
          refresh();
        }).catch(() => {
        });
        click("start", async () => {
          t = $("pace").value;
          if (t === "custom") {
            t = $("minutes").value + "+" + $("increment").value;
            if (!validTime(t)) {
              $("warning").textContent = tr(
                "Choose 1\u2013180 whole minutes and 0\u2013120 seconds of increment."
              );
              return;
            }
          }
          const color2 = type === "local" ? "w" : s === "r" ? Math.random() < 0.5 ? "w" : "b" : s;
          if (type === "lan") {
            $("start").disabled = true;
            try {
              const data = await api(
                "host&ip=" + encodeURIComponent(ips.value) + "&side=" + color2 + "&pace=" + encodeURIComponent(t)
              );
              reset("lan", color2, t);
              room = data.url;
              connect();
              invite();
            } catch {
              if ($("start")) {
                $("warning").textContent = tr(
                  "Unable to open this room. Check your network."
                );
                $("start").disabled = false;
              }
            }
          } else {
            reset(type, color2, t, null, n, $("engineVersion").value);
            sound("Confirmation");
          }
        });
      }
    );
  }
  function invite() {
    modal(
      "Invite a friend",
      '<p>Open this link on a second device connected to the same private network. Keep Walnut64 running on this PC.</p><input id="link" type="text" readonly aria-label="Invitation link"><button class="primary" id="copy">' + icon("Copy") + "Copy link</button><p>The first browser to join gets the other seat. Share only with your opponent.</p>",
      () => {
        $("link").value = room;
        $("link").onclick = () => $("link").select();
        click("copy", async () => {
          $("link").select();
          try {
            if (!document.execCommand("copy"))
              await navigator.clipboard.writeText(room);
            $("copy").textContent = tr("Copied");
          } catch {
            $("copy").textContent = tr("Press Ctrl+C to copy");
          }
        });
      }
    );
  }
  function send(msg) {
    if (socket?.readyState === 1)
      socket.send(JSON.stringify({ ...msg, round, version: line.length }));
    else {
      ready2 = false;
      busy = false;
      network = "Reconnecting\u2026";
      render4();
    }
  }
  function connect() {
    if (mode !== "lan") return;
    const w = socket = new WebSocket("ws://" + location.host + "/play");
    let seat = sessionStorage.getItem("ksSeat");
    if (!seat) {
      seat = Array.from(
        crypto.getRandomValues(new Uint8Array(16)),
        (b) => b.toString(16).padStart(2, "0")
      ).join("");
      sessionStorage.setItem("ksSeat", seat);
    }
    w.onopen = () => {
      if (w === socket) send({ key: desk || join, seat });
    };
    w.onmessage = ({ data }) => {
      if (socket !== w) return;
      let msg;
      try {
        msg = JSON.parse(data);
      } catch {
        w.close();
        return;
      }
      if (!validTime(msg.pace) || !Number.isInteger(msg.round) || !Array.isArray(msg.clock) || msg.clock.length !== 2 || !msg.clock.every((t) => Number.isFinite(t) && t >= 0)) {
        w.close();
        return;
      }
      if (round !== msg.round) {
        clearAnalysis();
        cg.cancelPremove();
        if (dialog.open) dialog.close();
        game = new Chess();
        line = [];
        result = "";
        recordId = String(Date.now());
        round = msg.round;
        lastTick = "";
      }
      const old = line.length;
      const replay = applyReplay(game, line, msg);
      if (replay.status === "mismatch") {
        send({ replay: true });
        return;
      }
      if (replay.status !== "ok") {
        w.close();
        return;
      }
      retry = 0;
      busy = false;
      if (!line.length && side !== msg.side) face = msg.side;
      side = msg.side;
      ready2 = msg.ready;
      offer = msg.offer;
      again = msg.again;
      if (result) {
        updateActions();
        return;
      }
      pace = msg.pace;
      clock = msg.clock;
      mark = pace !== "0" && replay.line.length && !msg.result ? performance.now() : 0;
      stamps = replay.line.map(() => [0, 0]);
      network = "Waiting for opponent";
      game = replay.game;
      line = replay.line;
      cursor = line.length;
      if (ready2 && $("link") && dialog.open) dialog.close();
      if (line.length === old + 1) capture(line.at(-1));
      if (msg.result || outcome()) {
        end3(outcome() || safeLANResult(msg.result));
        return;
      }
      if (line.length > old) moveAudio(line.at(-1));
      render4();
    };
    w.onclose = (e) => {
      if (socket !== w) return;
      ready2 = false;
      busy = false;
      const stop2 = [4001, 4003].includes(e.code) || retry >= 12;
      network = stop2 ? e.code === 4003 ? "Seat already taken" : "Room closed" : "Reconnecting\u2026";
      render4();
      if (!stop2) {
        retry++;
        setTimeout(() => {
          if (socket === w) connect();
        }, 1500);
      }
    };
  }
  function settings() {
    modal(
      "Settings",
      '<label for="locale">Language</label><select id="locale"><option value="en">English</option><option value="az">Az\u0259rbaycanca</option><option value="tr">T\xFCrk\xE7e</option><option value="ru">\u0420\u0443\u0441\u0441\u043A\u0438\u0439</option></select>' + enginePicker() + '<label class="row option">Evaluation bar<input type="checkbox" id="evalBar"></label><label for="theme">Board theme</label><select id="theme">' + Object.keys(themes2).map((t) => "<option>" + t + "</option>").join("") + '</select><label for="pieceSet">Pieces</label><select id="pieceSet"><option>Carved</option><option>Classic</option><option>Silhouette</option><option>Pewter</option></select><label for="pack">Sound pack</label><select id="pack"><option>Wood</option><option>Felt</option><option>Original</option></select><div class="row"><label for="volume">Sound volume</label><output id="vol"></output></div><input type="range" id="volume" min="0" max="100"><details><summary>Individual volumes</summary>' + Object.entries(channels).map(
        ([id, title]) => '<label class="row">' + title + '<input type="range" id="mix' + id + '" min="0" max="100"><output id="gain' + id + '"></output></label>'
      ).join("") + "</details>" + [
        ["tick", "Clock ticking"],
        ["warning", "Ten-second warning"],
        ["premove", "Allow premoves"],
        ["arrow", "Last-move arrow"],
        ["grain", "Wood grain on wooden boards"],
        ["coords", "Coordinates"],
        ["dots", "Show legal moves"],
        ["rotate", "Rotate board in pass & play"]
      ].map(
        ([id, t]) => '<label class="row option">' + t + '<input type="checkbox" id="' + id + '"></label>'
      ).join("") + '<div class="actions"><button id="done" class="primary">Done</button></div>',
      () => {
        $("locale").value = prefs.locale;
        $("locale").onchange = (event) => {
          prefs.locale = event.target.value;
          if (!desk) {
            try {
              localStorage.setItem("walnut64.locale", prefs.locale);
            } catch {
            }
          }
          $("breakdown").replaceChildren();
          setLocale(prefs.locale);
          style();
          render4();
          save();
          settings();
          $("locale").focus();
        };
        $("engineVersion").onchange = (e) => switchEngine(e.target.value);
        $("pack").value = prefs.pack;
        $("pack").onchange = (e) => {
          prefs.pack = e.target.value;
          sound("Move");
          save();
        };
        for (const id of Object.keys(channels)) {
          let update = function() {
            range(slider.id, prefs.mix[id] ?? 100);
            $("gain" + id).textContent = slider.value + "%";
          };
          const slider = $("mix" + id);
          slider.oninput = () => {
            prefs.mix[id] = +slider.value;
            update();
          };
          slider.onchange = () => {
            sound(id);
            save();
          };
          update();
        }
        $("pieceSet").value = prefs.pieces;
        $("pieceSet").onchange = (e) => {
          prefs.pieces = e.target.value;
          style();
          render4();
          save();
        };
        $("theme").value = prefs.theme;
        $("theme").onchange = (e) => {
          prefs.theme = e.target.value;
          style();
          save();
        };
        function volume() {
          range("volume", prefs.volume);
          $("vol").textContent = prefs.volume + "%";
        }
        volume();
        $("volume").oninput = (e) => {
          prefs.volume = +e.target.value;
          prefs.sound = prefs.volume > 0;
          volume();
          style();
        };
        $("volume").onchange = () => {
          sound("Move");
          save();
        };
        for (const id of [
          "tick",
          "warning",
          "premove",
          "evalBar",
          "arrow",
          "grain",
          "coords",
          "dots",
          "rotate"
        ]) {
          $(id).checked = prefs[id];
          $(id).onchange = (e) => {
            prefs[id] = e.target.checked;
            style();
            if (mode === "local" && prefs.rotate) face = turn();
            render4();
            save();
          };
        }
        click("done", () => dialog.close());
      }
    );
  }
  function help() {
    modal(
      "Walnut64",
      '<p>\xA9 Roman Vahabov &amp; Fateh &quot;Bio&quot; Mammadzada \xB7 AGPL-3.0-or-later</p><p><strong>Playing</strong><br>Click or drag a piece to move it. Castle by moving the king two squares. Right-drag to draw an arrow or right-click to mark a square.</p><p><strong>Shortcuts</strong><br>F11 toggles fullscreen. P pauses the computer game. Queue a move on your opponent\u2019s turn and press Escape to cancel. B toggles focus mode, F flips the board, U takes back a move and H gives a hint. Use \u2190 and \u2192 to review, then End to return to play. Clocks start after White\u2019s first move and run during review.</p><p><strong>Analysis</strong><br>Evaluate shows the position from White\u2019s perspective. After play, choose Analyze game. Click a count to cycle through those moves or the best move to see it on the board. Accuracy estimates how well you preserved your winning chances. Import a PGN or search Chess.com and Lichess by username in My games.</p><p><strong>Multiplayer</strong><br>Choose New game and select Pass & play or LAN. Hints and undo are off in LAN games. Use trusted networks only. LAN traffic is unencrypted.</p><p><strong>Open source \xB7 v2.8.1</strong><br>Chessground, Lila material scoring, original carved pieces, classic pieces by Colin M. L. Burnett, Lichess sounds and opening data, adapted Lila-WS history, chess.js and Stockfish.js 19, 18, 17.1 Lite. Independent of Lichess.</p><p><a href="/source.zip" download="Walnut64-2.8.1-source.zip">Source code and licenses</a></p>'
    );
  }
  function paintNames() {
    const players = archived?.players;
    document.body.classList.toggle("imported", !!players);
    nameplate($("upperPlayer"), players, full(other(face)));
    nameplate($("lowerPlayer"), players, full(face));
  }
  async function requestPortrait(query) {
    const response = await fetch("/api?action=portrait", {
      method: "POST",
      headers: { "X-Desk": desk },
      body: JSON.stringify(query)
    });
    if (response.ok) return response.blob();
  }
  function openImport(item, row) {
    if (mode === "lan" && !result)
      return tip("Finish this LAN game before opening another.");
    library = [item, ...library.filter((g) => g.id !== item.id)].slice(0, 50);
    if (!reset("review", item.side, "0", item)) return;
    study(true);
    if (!item.players || !row) return;
    fetchPortraits(item.players, row, requestPortrait, (color2, image) => {
      if (!library.includes(item)) return;
      item.players[color2 + "Image"] = image;
      if (archived?.id === item.id) {
        archived.players[color2 + "Image"] = image;
        paintNames();
      }
      save();
    });
  }
  function onlineSearch() {
    modal(
      "Import online",
      searchPanel,
      () => connectSearch(
        (query, signal) => api("publicGames", JSON.stringify(query), signal),
        openImport,
        archive,
        dialog,
        prefs.locale
      )
    );
  }
  function archive() {
    const entries = [
      ...saved ? [saved] : [],
      ...library.filter((x) => x.id !== saved?.id)
    ];
    modal(
      "My games",
      '<p>Up to 50 games are kept on this PC. Finished games open in review mode.</p><button id="importOnline" class="primary">Chess.com \xB7 Lichess</button><label>Import PGN<input id="importPGN" type="file" accept=".pgn,.txt"></label><p id="importError" role="alert"></p><div id="records"></div>',
      () => {
        const root = $("records");
        $("importPGN").disabled = mode === "lan" && !result;
        $("importOnline").disabled = $("importPGN").disabled;
        click("importOnline", onlineSearch);
        $("importPGN").onchange = async (e) => {
          const file2 = e.target.files[0];
          if (!file2) return;
          try {
            if (file2.size > 25e4) throw Error("Select one PGN under 250 KB.");
            const item = readGame(await file2.text());
            if (root !== $("records") || !dialog.open) return;
            openImport(item);
          } catch (err) {
            $("importError").textContent = tr(err.message);
            e.target.value = "";
          }
        };
        if (!entries.length)
          root.textContent = tr("Play a move to save your first game.");
        for (const item of entries) {
          const div = document.createElement("div");
          div.className = "archiveRow";
          const text = document.createElement("div"), sub = document.createElement("small"), btn = document.createElement("button");
          text.textContent = (item.players ? item.players.white + " \u2013 " + item.players.black : tr(labels[item.mode])) + " \xB7 " + tr(item.result?.split(" \xB7 ")[0] || "Unfinished");
          sub.textContent = (item.players ? item.players.site + " \xB7 " : "") + new Date(item.date).toLocaleDateString(prefs.locale) + " \xB7 " + moveCount(Math.ceil(item.moves.length / 2));
          text.append(sub);
          const resume = !item.result && item.mode !== "lan";
          btn.textContent = tr(resume ? "Resume" : "Review");
          btn.onclick = () => {
            if (mode === "lan" && !result) {
              dialog.close();
              tip("Finish this LAN game before opening another.");
              return;
            }
            reset(
              resume ? item.mode : "review",
              item.side,
              resume ? item.pace : "0",
              item
            );
          };
          if (item.players) {
            const pair = document.createElement("span");
            pair.className = "profilePair";
            pair.append(
              playerBadge(item.players, "white"),
              playerBadge(item.players, "black")
            );
            div.append(pair);
          }
          div.append(text, btn);
          root.append(div);
        }
      }
    );
  }
  function exportPGN() {
    const m = archived?.mode || mode, ai = m === "cpu";
    const who = (c) => ai && c !== side ? "Stockfish " + (archived ? archived.engine || "17.1" : prefs.engine) + " level " + (archived?.level || prefs.level) : m === "local" ? name(c) : c === side ? "Player" : "Opponent";
    const score = result.startsWith("White") ? "1-0" : result.startsWith("Black") ? "0-1" : result.startsWith("Draw") ? "1/2-1/2" : "*";
    const g = new Chess();
    for (const x of line) g.move(decode2(uci(x)));
    g.header(
      "Event",
      "Walnut64",
      "Site",
      archived?.players?.site || "Local",
      "Date",
      new Date(archived?.date || Date.now()).toISOString().slice(0, 10).replaceAll("-", "."),
      "Round",
      "1",
      "White",
      archived?.players?.white || who("w"),
      "Black",
      archived?.players?.black || who("b"),
      "Result",
      score
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([g.pgn()], { type: "application/x-chess-pgn" })
    );
    a.download = "Walnut64-" + recordId + ".pgn";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 3e4);
  }
  click("new", setup);
  click("mode", setup);
  click("focus", focusBoard);
  click("customize", settings);
  click("badge", () => {
    modal(
      "Difficulty",
      enginePicker() + '<div class="row"><label for="quickLevel">Computer level</label><output id="quickLabel"></output></div><input type="range" min="1" max="10" id="quickLevel"><button class="primary" id="applyLevel">Apply</button>',
      () => {
        const refresh = (n) => {
          range("quickLevel", n);
          $("quickLabel").textContent = language(n);
        };
        refresh(prefs.level);
        $("quickLevel").oninput = (e) => refresh(+e.target.value);
        click("applyLevel", () => {
          prefs.level = +$("quickLevel").value;
          if (prefs.engine !== $("engineVersion").value) {
            switchEngine($("engineVersion").value);
            dialog.close();
            return;
          }
          updateLevel();
          save();
          bot();
          dialog.close();
        });
      }
    );
  });
  click("archive", archive);
  click("export", exportPGN);
  click("settings", settings);
  click("help", help);
  click("audio", () => {
    prefs.sound = !prefs.sound;
    if (prefs.sound && !prefs.volume) prefs.volume = 65;
    style();
    sound("Move");
    save();
  });
  click("undo", undo);
  click("hint", hint);
  click("flip", () => {
    face = other(face);
    render4();
  });
  click("first", () => review(0));
  click("prev", () => review(cursor - 1));
  click("next", () => review(cursor + 1));
  click("last", () => review(line.length));
  click("moves", (e) => {
    if (e.target.dataset.ply) review(+e.target.dataset.ply);
  });
  click("resign", () => {
    const loser = mode === "local" ? turn() : side;
    modal(
      "Resign game?",
      "<p>" + name(other(loser)) + ' will win by resignation.</p><div class="actions"><button id="stay">Keep playing</button><button id="yes">Resign</button></div>',
      () => {
        click("stay", () => dialog.close());
        click("yes", () => {
          dialog.close();
          if (mode === "lan") send({ resign: true });
          else end3(name(other(loser)) + " wins \xB7 Resignation");
        });
      }
    );
  });
  $("level").oninput = (e) => {
    prefs.level = +e.target.value;
    updateLevel();
  };
  $("level").onchange = () => {
    save();
    bot();
  };
  document.addEventListener("keydown", (e) => {
    if (dialog.open || $("displayDialog").open || e.altKey || e.ctrlKey || e.metaKey || e.target.matches("input,select"))
      return;
    if (e.key === "Escape" && cg.state.premovable.current) {
      cg.cancelPremove();
      return;
    }
    if (e.key === "Escape" && document.body.classList.contains("focus")) {
      focusBoard();
      return;
    }
    const id = {
      p: "pause",
      b: "focus",
      f: "flip",
      u: "undo",
      h: "hint",
      arrowleft: "prev",
      arrowright: "next",
      home: "first",
      end: "last"
    }[e.key.toLowerCase()];
    if (id) {
      e.preventDefault();
      $(id).click();
    }
  });
  function capture(m) {
    if (!m.captured || !display.animation || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const tile = m.isEnPassant() ? m.to[0] + m.from[1] : m.to;
    const x = tile.charCodeAt(0) - 97, y = 8 - Number(tile[1]);
    const ghost = document.createElement("img");
    ghost.alt = "";
    ghost.src = pieceDir() + "/" + other(m.color) + m.captured.toUpperCase() + ".svg";
    ghost.className = "taken";
    ghost.style.left = (face === "w" ? x : 7 - x) * 12.5 + "%";
    ghost.style.top = (face === "w" ? y : 7 - y) * 12.5 + "%";
    $("surface").append(ghost);
    setTimeout(() => ghost.remove(), display.animation + 80);
  }
  function updateActions() {
    const lan = mode === "lan", me = side === "w" ? 1 : 2;
    $("pause").hidden = mode !== "cpu" || !!result;
    $("pause").title = tr(paused ? "Resume game (P)" : "Pause game (P)");
    $("pause").innerHTML = icon(paused ? "Play" : "Pause");
    $("pause").setAttribute("aria-pressed", String(paused));
    $("pause").disabled = $("pause").hidden;
    $("draw").hidden = !!result;
    $("draw").textContent = tr(
      offer === me ? "Draw offered" : offer ? "Accept draw" : "Offer draw"
    );
    $("draw").disabled = paused || busy || !atEnd() || lan && (!ready2 || offer === me) || mode === "cpu" && !human();
    $("decline").hidden = !!result || !offer || offer === me;
    $("rematch").hidden = !result || mode === "review";
    $("rematch").disabled = lan && (!ready2 || again === me);
    $("rematch").textContent = tr(
      again === me ? "Requested" : again ? "Accept rematch" : "Rematch"
    );
    $("study").hidden = lan && !result || studying;
    $("study").textContent = tr(result ? "Analyze game" : "Evaluate");
    $("matchActions").hidden = [...$("matchActions").children].every(
      (b) => b.hidden
    );
  }
  click("pause", () => {
    if (mode !== "cpu" || result) return;
    clocks();
    if (result) return;
    if (!paused) {
      clock = times();
      mark = 0;
      cancel3();
      drawEngine.cancel();
    } else if (line.length && pace !== "0") mark = performance.now();
    paused = !paused;
    render4();
    save();
    bot();
  });
  function rematch() {
    if (!result || mode === "review") return;
    dialog.close();
    if (mode === "lan") send({ action: "rematch" });
    else reset(mode, mode === "cpu" ? other(side) : "w", pace);
  }
  click("rematch", rematch);
  click("decline", () => send({ action: "decline" }));
  click("draw", () => {
    if (mode === "lan") return send({ action: offer ? "accept" : "draw" });
    if (mode === "local") {
      modal(
        "Draw offered",
        "<p>" + name(other(turn())) + ', accept a draw?</p><div class="actions"><button id="noDraw">Decline</button><button class="primary" id="yesDraw">Accept draw</button></div>',
        () => {
          click("noDraw", () => dialog.close());
          click("yesDraw", () => end3("Draw \xB7 Agreement"));
        }
      );
      return;
    }
    if (line.length < 20) return tip("Stockfish considers draws after move 10.");
    const fen = game.fen();
    drawEngine.run(
      [fen],
      (_, score) => {
        if (result || paused || fen !== game.fen()) return;
        if (score.cp * (side === "w" ? 1 : -1) >= -35) end3("Draw \xB7 Agreement");
        else tip("Stockfish declined the draw.");
      },
      () => tip("Draw evaluation unavailable.")
    );
  });
  function clearAnalysis() {
    analyzer.cancel();
    drawEngine.cancel();
    studying = false;
    scores = [];
    grades = [];
    analysisKey = "";
    cg.setAutoShapes([]);
  }
  function study(on) {
    if (!on) clearAnalysis();
    else if (mode !== "lan" || result) {
      studying = true;
      if (document.body.classList.contains("focus")) focusBoard();
    }
    updateActions();
    updateStudy();
    drawIcons();
  }
  click("study", () => study(true));
  click("stopStudy", () => study(false));
  var paintGraph = reviewGraph($("graph"), review, scoreText);
  var coachKey;
  function paintCoach(previous, current2) {
    const key = previous ? previous.label + prefs.locale : "";
    if (coachKey === previous && $("coach").dataset.key === key) return;
    coachKey = previous;
    const root = $("coach");
    root.replaceChildren();
    root.dataset.key = key || "";
    if (!previous) return;
    const { reason, lines } = explain(
      line[cursor - 1],
      scores[cursor - 1],
      current2,
      previous,
      line[cursor - 2]
    );
    root.textContent = reason;
    for (const [label, text] of lines) {
      const row = document.createElement("div"), moves = document.createElement("b");
      moves.textContent = text;
      row.append(label + " ", moves);
      root.append(row);
    }
  }
  function scoreText(value) {
    if (!value) return "\u2026";
    if (value.mated) return value.cp > 0 ? "1\u20130" : "0\u20131";
    if (value.mate)
      return (value.mate > 0 ? "+" : "\u2212") + "M" + Math.abs(value.mate);
    return (value.cp > 0 ? "+" : "") + (value.cp / 100).toFixed(2);
  }
  function paintStudy() {
    refreshMeter();
    const previous = grades[cursor], current2 = scores[cursor];
    $("evaluation").textContent = scoreText(current2);
    $("whiteShare").style.width = 50 + 50 * Math.tanh((current2?.cp || 0) / 500) + "%";
    $("progress").textContent = result ? scores.length === line.length + 1 ? tr("Complete") : Math.max(0, scores.length - 1) + " / " + line.length : tr("Live \xB7 White\u2019s view");
    $("verdict").textContent = previous ? line[cursor - 1].san + " \xB7 " + tr(previous.label) + "  " + scoreText(scores[cursor - 1]) + " \u2192 " + scoreText(current2) : current2 ? cursor ? tr("Position after {move}").replace("{move}", line[cursor - 1].san) : tr("Starting position") : tr("Evaluating\u2026");
    $("verdict").dataset.grade = previous?.label || "";
    paintCoach(previous, current2);
    const at = previous ? cursor - 1 : cursor;
    const pick = scores[at];
    $("best").hidden = !pick?.best;
    if (pick?.best) {
      $("best").textContent = tr(previous ? "Best was" : "Best move") + " " + pick.san + " \u2192";
      click("best", () => {
        if (at !== cursor) review(at);
        cg.setAutoShapes([
          {
            orig: pick.best.slice(0, 2),
            dest: pick.best.slice(2, 4),
            brush: "green"
          }
        ]);
        tip(tr(name(at % 2 ? "b" : "w")) + " \xB7 " + pick.san);
      });
    }
    if (!result) return;
    paintGraph(scores, grades, line, cursor);
    const stats = ["w", "b"].map((c) => {
      const moves = grades.filter((g, i) => g && line[i - 1].color === c);
      return tr(name(c)) + " " + (moves.length ? (moves.reduce((s, g) => s + g.accuracy, 0) / moves.length / 100).toLocaleString(prefs.locale, {
        style: "percent",
        minimumFractionDigits: 1,
        maximumFractionDigits: 1
      }) : "\u2014");
    });
    $("accuracy").textContent = tr("Accuracy") + " \xB7 " + stats.join("   ");
    $("accuracy").title = tr("Estimated from average move quality");
    paintBreakdown();
  }
  function paintBreakdown() {
    const root = $("breakdown");
    const counts = summarize(grades);
    if (!root.children.length) {
      for (const text of ["Jump to move", "White", "Black"]) {
        const heading = document.createElement("strong");
        heading.textContent = tr(text);
        root.append(heading);
      }
      for (const [category] of counts) {
        const label = document.createElement("span");
        label.textContent = tr(category);
        label.dataset.grade = category;
        root.append(label);
        for (let side2 = 0; side2 < 2; side2++) {
          const button = document.createElement("button");
          button.type = "button";
          button.onclick = () => {
            const plies = summarize(grades).get(category)[side2];
            if (plies.length) review(plies.find((p) => p > cursor) ?? plies[0]);
          };
          root.append(button);
        }
      }
    }
    let index = 3;
    for (const [category, sides] of counts) {
      index++;
      sides.forEach((plies, side2) => {
        const b = root.children[index++];
        b.textContent = plies.length;
        b.disabled = !plies.length;
        b.classList.toggle("current", plies.includes(cursor));
        b.title = [
          tr("Jump to move"),
          tr(side2 ? "Black" : "White"),
          tr(category),
          plies.length
        ].join(" \xB7 ");
        b.setAttribute("aria-label", b.title);
      });
    }
  }
  function annotate(i) {
    const g = grades[i];
    if (!g) return;
    const button = $("moves").querySelector('[data-ply="' + i + '"]');
    if (!button) return;
    button.dataset.grade = g.label;
    button.title = tr(g.label) + " \xB7 " + tr("Best") + " " + scores[i - 1].san;
  }
  var updateMeter = boardMeter(
    $("boardMeter"),
    evaluator(() => prefs.engine),
    scoreText
  );
  function refreshMeter() {
    const enabled = barAllowed(prefs.evalBar, mode, result);
    $("meter").hidden = !enabled;
    updateMeter({
      enabled,
      orientation: face,
      version: prefs.engine,
      fen: cursor ? line[cursor - 1].after : new Chess().fen(),
      score: studying ? scores[cursor] : null,
      liveStudy: studying && !result
    });
  }
  function updateStudy() {
    $("analysis").hidden = !studying;
    $("analysisEngine").textContent = "Stockfish " + prefs.engine;
    $("breakdown").hidden = !studying || !result;
    document.body.classList.toggle("studying", studying);
    document.body.classList.toggle("report", studying && !!result);
    if (!studying) {
      refreshMeter();
      for (const b of $("moves").querySelectorAll("[data-grade]")) {
        delete b.dataset.grade;
        b.removeAttribute("title");
      }
      return;
    }
    $("accuracy").hidden = $("graph").hidden = !result;
    const fen = cursor ? line[cursor - 1].after : new Chess().fen();
    const key = result ? "finished:" + recordId : "live:" + fen;
    if (analysisKey === key) {
      grades.forEach((_, i) => annotate(i));
      paintStudy();
      return;
    }
    analysisKey = key;
    scores = [];
    grades = [];
    $("breakdown").replaceChildren();
    const positions = result ? [new Chess().fen(), ...line.map((m) => m.after)] : [fen];
    paintStudy();
    analyzer.run(
      positions,
      (index, data) => {
        const i = result ? index : cursor;
        if (result && i === line.length && game.isDraw())
          data = { cp: 0, draw: true };
        scores[i] = data;
        if (result) {
          if (i) {
            grades[i] = grade(scores[i - 1], data, line[i - 1]);
            annotate(i);
          }
        }
        paintStudy();
      },
      () => {
        study(false);
        tip("Stockfish analysis unavailable. Try again.");
      }
    );
  }
  async function boot() {
    fetch("book.json").then((r) => r.json()).then((b) => {
      book = b;
      showMoves();
      drawIcons();
    });
    if (desk)
      try {
        const d = await api("load");
        if (d.display)
          document.dispatchEvent(
            new CustomEvent("walnut64:restore", {
              detail: sanitizeDisplay(d.display)
            })
          );
        prefs = sanitizePreferences(d.prefs, prefs);
        library = sanitizeLibrary(d.library);
        saved = sanitizeRecord(d.saved);
        if (saved?.result || saved && !["cpu", "local"].includes(saved.mode))
          saved = null;
        lastSavedData = JSON.stringify({ prefs, display, library, saved });
      } catch {
        tip("Local saves unavailable");
      }
    if (!desk) {
      try {
        const locale = localStorage.getItem("walnut64.locale");
        if (locales.includes(locale)) prefs.locale = locale;
      } catch {
      }
    }
    setLocale(prefs.locale);
    selectEngine(prefs.engine);
    loaded = true;
    swatches();
    style();
    if (join) {
      reset("lan", "b");
      connect();
    } else if (saved) {
      const restored = reset(saved.mode, saved.side, saved.pace, saved);
      tip(
        restored ? "Resumed your last game" : "Saved game could not be restored. Started a new game."
      );
    } else reset("cpu", "w");
  }
  boot();
})();
/*! Bundled license information:

chess.js/dist/esm/chess.js:
  (**
   * @license
   * Copyright (c) 2025, Jeff Hlywa (jhlywa@gmail.com)
   * All rights reserved.
   *
   * Redistribution and use in source and binary forms, with or without
   * modification, are permitted provided that the following conditions are met:
   *
   * 1. Redistributions of source code must retain the above copyright notice,
   *    this list of conditions and the following disclaimer.
   * 2. Redistributions in binary form must reproduce the above copyright notice,
   *    this list of conditions and the following disclaimer in the documentation
   *    and/or other materials provided with the distribution.
   *
   * THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
   * AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
   * IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE
   * ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT OWNER OR CONTRIBUTORS BE
   * LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR
   * CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF
   * SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS
   * INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN
   * CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
   * ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE
   * POSSIBILITY OF SUCH DAMAGE.
   *)

lucide/dist/esm/defaultAttributes.mjs:
lucide/dist/esm/createElement.mjs:
lucide/dist/esm/shared/src/utils/mergeClasses.mjs:
lucide/dist/esm/shared/src/utils/hasA11yProp.mjs:
lucide/dist/esm/shared/src/utils/toCamelCase.mjs:
lucide/dist/esm/shared/src/utils/toPascalCase.mjs:
lucide/dist/esm/replaceElement.mjs:
lucide/dist/esm/icons/arrow-down-up.mjs:
lucide/dist/esm/icons/book-open.mjs:
lucide/dist/esm/icons/bot.mjs:
lucide/dist/esm/icons/check.mjs:
lucide/dist/esm/icons/chess-knight.mjs:
lucide/dist/esm/icons/chevron-down.mjs:
lucide/dist/esm/icons/chevron-left.mjs:
lucide/dist/esm/icons/chevron-right.mjs:
lucide/dist/esm/icons/chevrons-left.mjs:
lucide/dist/esm/icons/chevrons-right.mjs:
lucide/dist/esm/icons/circle-question-mark.mjs:
lucide/dist/esm/icons/clock-3.mjs:
lucide/dist/esm/icons/copy.mjs:
lucide/dist/esm/icons/download.mjs:
lucide/dist/esm/icons/flag.mjs:
lucide/dist/esm/icons/infinity.mjs:
lucide/dist/esm/icons/lightbulb.mjs:
lucide/dist/esm/icons/list-ordered.mjs:
lucide/dist/esm/icons/maximize-2.mjs:
lucide/dist/esm/icons/minimize-2.mjs:
lucide/dist/esm/icons/moon.mjs:
lucide/dist/esm/icons/pause.mjs:
lucide/dist/esm/icons/play.mjs:
lucide/dist/esm/icons/plus.mjs:
lucide/dist/esm/icons/rotate-ccw-clock.mjs:
lucide/dist/esm/icons/scale.mjs:
lucide/dist/esm/icons/settings.mjs:
lucide/dist/esm/icons/sun.mjs:
lucide/dist/esm/icons/undo-2.mjs:
lucide/dist/esm/icons/user-round.mjs:
lucide/dist/esm/icons/users.mjs:
lucide/dist/esm/icons/volume-2.mjs:
lucide/dist/esm/icons/volume-x.mjs:
lucide/dist/esm/icons/wifi.mjs:
lucide/dist/esm/icons/x.mjs:
lucide/dist/esm/lucide.mjs:
  (**
   * @license lucide v1.96.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)
*/
